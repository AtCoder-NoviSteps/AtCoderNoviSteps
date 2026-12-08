import { default as prisma } from '#lib/server/database.js';
import { TaskGrade } from '@prisma/client';
import { sha256 } from '#lib/utils/hash.js';
import type { VoteGradeResult } from '#features/votes/types/vote_result.js';
import { computeMedianGrade } from '#features/votes/utils/median.js';
import {
  MIN_VOTES_FOR_STATISTICS,
  MIN_VOTES_FOR_PROVISIONAL_GRADE,
} from '#features/votes/constants/statistics.js';
import { invalidateVoteCaches } from '#features/votes/server/cache.js';

export async function getVoteGrade(userId: string, taskId: string): Promise<VoteGradeResult> {
  const voteRecord = await prisma.voteGrade.findUnique({
    where: {
      userId_taskId: { userId: userId, taskId: taskId },
    },
  });
  let voted = false;
  let grade = null;

  if (voteRecord !== null) {
    voted = true;
    grade = voteRecord.grade;
  }

  return {
    voted: voted,
    grade: grade,
  };
}

export async function getVoteGradesByUser(userId: string): Promise<Map<string, TaskGrade>> {
  const votes = await prisma.voteGrade.findMany({
    where: { userId },
    select: { taskId: true, grade: true },
  });

  return new Map(votes.map(({ taskId, grade }) => [taskId, grade]));
}

export async function upsertVoteGradeTables(
  userId: string,
  taskId: string,
  grade: TaskGrade,
): Promise<{ success: true }> {
  await writeVote(taskId, async (tx) => {
    const existing = await findVoteRecord(tx, userId, taskId);

    if (existing?.grade === grade) {
      return false;
    }

    if (existing) {
      await decrementGradeCounter(tx, taskId, existing.grade);
    }

    await upsertVoteRecord(tx, userId, taskId, grade);
    await incrementGradeCounter(tx, taskId, grade);

    return true;
  });

  return { success: true };
}

export async function removeVoteGrade(userId: string, taskId: string): Promise<{ success: true }> {
  await writeVote(taskId, async (tx) => {
    const existing = await findVoteRecord(tx, userId, taskId);

    if (!existing) {
      return false;
    }

    await deleteVoteRecord(tx, userId, taskId);
    await decrementGradeCounter(tx, taskId, existing.grade);

    return true;
  });

  return { success: true };
}

// ---------------------------------------------------------------------------
// Transaction helpers
// ---------------------------------------------------------------------------

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Runs a vote change under the task row lock, then syncs the statistics and caches.
 * @param changeVote - Returns `false` when it left the vote unchanged, which skips the sync.
 */
async function writeVote(
  taskId: string,
  changeVote: (tx: TxClient) => Promise<boolean>,
): Promise<void> {
  const isUpdated = await prisma.$transaction(async (tx) => {
    const officialGrade = await lockOfficialGrade(tx, taskId);
    const hasChanged = await changeVote(tx);

    if (!hasChanged) {
      return false;
    }

    await syncVoteStatistics(tx, taskId, officialGrade);

    return true;
  });

  if (isUpdated) {
    invalidateVoteCaches();
  }
}

async function lockOfficialGrade(tx: TxClient, taskId: string): Promise<TaskGrade> {
  // Serializes vote writes for the same task so the counters and statistics stay consistent.
  const [task] = await tx.$queryRaw<{ grade: TaskGrade }[]>`
    SELECT "grade" FROM "task" WHERE "task_id" = ${taskId} FOR NO KEY UPDATE
  `;

  if (!task) {
    throw new Error('Task not found.');
  }

  return task.grade;
}

async function findVoteRecord(tx: TxClient, userId: string, taskId: string) {
  return tx.voteGrade.findUnique({ where: { userId_taskId: { userId, taskId } } });
}

async function upsertVoteRecord(
  tx: TxClient,
  userId: string,
  taskId: string,
  grade: TaskGrade,
): Promise<void> {
  const voteId = await sha256(taskId + userId);

  await tx.voteGrade.upsert({
    where: { userId_taskId: { userId, taskId } },
    update: { grade },
    create: { id: voteId, userId, taskId, grade, createdAt: new Date(), updatedAt: new Date() },
  });
}

async function deleteVoteRecord(tx: TxClient, userId: string, taskId: string): Promise<void> {
  await tx.voteGrade.delete({ where: { userId_taskId: { userId, taskId } } });
}

async function incrementGradeCounter(
  tx: TxClient,
  taskId: string,
  grade: TaskGrade,
): Promise<void> {
  const counterId = await sha256(taskId + grade);

  await tx.votedGradeCounter.upsert({
    where: { taskId_grade: { taskId, grade } },
    update: { count: { increment: 1 } },
    create: {
      id: counterId,
      taskId,
      grade,
      count: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });
}

async function decrementGradeCounter(
  tx: TxClient,
  taskId: string,
  grade: TaskGrade,
): Promise<void> {
  // updateMany does not throw if the row is missing (data inconsistency guard).
  // count is also guarded to never go below zero.
  await tx.votedGradeCounter.updateMany({
    where: { taskId, grade, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}

async function syncVoteStatistics(
  tx: TxClient,
  taskId: string,
  officialGrade: TaskGrade,
): Promise<void> {
  const counters = await tx.votedGradeCounter.findMany({
    where: { taskId },
    orderBy: { grade: 'asc' },
  });
  const minVotes =
    officialGrade === TaskGrade.PENDING
      ? MIN_VOTES_FOR_PROVISIONAL_GRADE
      : MIN_VOTES_FOR_STATISTICS;
  const medianGrade = computeMedianGrade(counters, minVotes);

  if (medianGrade === null) {
    await tx.votedGradeStatistics.deleteMany({ where: { taskId } });
    return;
  }

  const statsId = await sha256(taskId + 'stats');

  await tx.votedGradeStatistics.upsert({
    where: { taskId },
    update: { grade: medianGrade },
    create: {
      id: statsId,
      taskId,
      grade: medianGrade,
      isExperimental: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });
}
