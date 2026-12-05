import { default as prisma } from '#lib/server/database.js';
import { TaskGrade } from '@prisma/client';
import { sha256 } from '#lib/utils/hash.js';
import type { VoteGradeResult } from '#features/votes/types/vote_result.js';
import { computeMedianGrade } from '#features/votes/utils/median.js';
import {
  MIN_VOTES_FOR_AUTO_CONFIRMATION,
  MIN_VOTES_FOR_STATISTICS,
  MIN_VOTES_FOR_PROVISIONAL_GRADE,
} from '#features/votes/constants/statistics.js';
import { invalidateVoteCaches } from '#features/votes/server/cache.js';
import { invalidateTaskCaches } from '#lib/server/tasks/cache.js';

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

export async function upsertVoteGradeTables(
  userId: string,
  taskId: string,
  grade: TaskGrade,
): Promise<{ success: true }> {
  const { voteChanged, gradeConfirmed } = await prisma.$transaction(async (tx) => {
    const officialGrade = await lockTaskGrade(tx, taskId);
    if (officialGrade === null) {
      throw new Error('Cannot vote for a missing task.');
    }

    const existing = await tx.voteGrade.findUnique({
      where: { userId_taskId: { userId, taskId } },
    });

    if (existing?.grade === grade) {
      return { voteChanged: false, gradeConfirmed: false };
    }

    if (existing) {
      await decrementOldGradeCounter(tx, taskId, existing.grade);
    }
    await upsertVoteRecord(tx, userId, taskId, grade);
    await incrementNewGradeCounter(tx, taskId, grade);

    const isPending = officialGrade === TaskGrade.PENDING;
    const voteCounts = isPending
      ? await countVotesByGrade(tx, taskId)
      : await tx.votedGradeCounter.findMany({ where: { taskId }, orderBy: { grade: 'asc' } });
    const minVotes = isPending ? MIN_VOTES_FOR_PROVISIONAL_GRADE : MIN_VOTES_FOR_STATISTICS;
    const median = computeMedianGrade(voteCounts, minVotes);
    if (median === null) {
      return { voteChanged: true, gradeConfirmed: false };
    }

    await updateVoteStatistics(tx, taskId, median);

    const total = voteCounts.reduce((sum, voteCount) => sum + voteCount.count, 0);
    const gradeConfirmed =
      isPending &&
      !existing &&
      total >= MIN_VOTES_FOR_AUTO_CONFIRMATION &&
      (await autoConfirmTaskGrade(tx, taskId, median));

    return { voteChanged: true, gradeConfirmed };
  });

  if (voteChanged) {
    invalidateVoteCaches();
  }
  if (gradeConfirmed) {
    invalidateTaskCaches();
  }

  return { success: true };
}

// ---------------------------------------------------------------------------
// Transaction helpers
// ---------------------------------------------------------------------------

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

async function lockTaskGrade(tx: TxClient, taskId: string): Promise<TaskGrade | null> {
  // Serialize votes for this task before reading the previous vote and counters.
  const [task] = await tx.$queryRaw<Array<{ grade: TaskGrade }>>`
    SELECT "grade" FROM "task" WHERE "task_id" = ${taskId} FOR NO KEY UPDATE
  `;
  return task?.grade ?? null;
}

async function countVotesByGrade(tx: TxClient, taskId: string) {
  // Each vote row represents one user, even if legacy counters have drifted.
  const votes = await tx.voteGrade.groupBy({
    by: ['grade'],
    where: { taskId },
    orderBy: { grade: 'asc' },
    _count: { _all: true },
  });
  return votes.map(({ grade, _count }) => ({ grade, count: _count._all }));
}

async function autoConfirmTaskGrade(
  tx: TxClient,
  taskId: string,
  grade: TaskGrade,
): Promise<boolean> {
  const { count } = await tx.task.updateMany({
    where: { task_id: taskId, grade: TaskGrade.PENDING },
    data: { grade },
  });
  if (count === 0) {
    return false;
  }

  await tx.taskGradeAutoConfirmation.create({ data: { taskId, grade } });
  return true;
}

async function decrementOldGradeCounter(
  tx: TxClient,
  taskId: string,
  oldGrade: TaskGrade,
): Promise<void> {
  // updateMany does not throw if the row is missing (data inconsistency guard).
  // count is also guarded to never go below zero.
  await tx.votedGradeCounter.updateMany({
    where: { taskId, grade: oldGrade, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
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

async function incrementNewGradeCounter(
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

async function updateVoteStatistics(
  tx: TxClient,
  taskId: string,
  medianGrade: TaskGrade,
): Promise<void> {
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
