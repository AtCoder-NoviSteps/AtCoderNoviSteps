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

// 概念実装（読み込み→処理を同一トランザクション内で行う）
export async function upsertVoteGradeTables(
  userId: string,
  taskId: string,
  grade: TaskGrade,
): Promise<{ success: true }> {
  const isUpdated = await prisma.$transaction(async (tx) => {
    const officialGrade = await lockTaskGrade(tx, taskId);
    if (!officialGrade) {
      throw new Error('Task not found.');
    }

    const existing = await tx.voteGrade.findUnique({
      where: { userId_taskId: { userId, taskId } },
    });

    if (existing?.grade === grade) {
      return false;
    }

    if (existing) {
      await decrementOldGradeCounter(tx, taskId, existing.grade);
    }
    await upsertVoteRecord(tx, userId, taskId, grade);
    await incrementNewGradeCounter(tx, taskId, grade);

    await refreshVoteStatistics(tx, taskId, officialGrade);
    return true;
  });

  if (isUpdated) {
    invalidateVoteCaches();
  }

  return { success: true };
}

export async function removeVoteGrade(userId: string, taskId: string): Promise<{ success: true }> {
  const isUpdated = await prisma.$transaction(async (tx) => {
    const officialGrade = await lockTaskGrade(tx, taskId);
    if (!officialGrade) {
      return false;
    }

    const where = { userId_taskId: { userId, taskId } };
    const existing = await tx.voteGrade.findUnique({ where });
    if (!existing) {
      return false;
    }

    await tx.voteGrade.delete({ where });
    await decrementOldGradeCounter(tx, taskId, existing.grade);
    if (!(await refreshVoteStatistics(tx, taskId, officialGrade))) {
      await tx.votedGradeStatistics.deleteMany({ where: { taskId } });
    }
    return true;
  });

  if (isUpdated) {
    invalidateVoteCaches();
  }

  return { success: true };
}

// ---------------------------------------------------------------------------
// Transaction helpers
// ---------------------------------------------------------------------------

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

async function lockTaskGrade(tx: TxClient, taskId: string): Promise<TaskGrade | null> {
  // A vote change and its counters must be serialized with other writes for the same task.
  const [task] = await tx.$queryRaw<{ grade: TaskGrade }[]>`
    SELECT "grade" FROM "task" WHERE "task_id" = ${taskId} FOR NO KEY UPDATE
  `;
  return task?.grade ?? null;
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

async function refreshVoteStatistics(
  tx: TxClient,
  taskId: string,
  officialGrade: TaskGrade,
): Promise<boolean> {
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
    return false;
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
  return true;
}
