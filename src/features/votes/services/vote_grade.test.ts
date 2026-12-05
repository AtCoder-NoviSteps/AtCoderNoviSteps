import { describe, test, expect, vi } from 'vitest';

import { TaskGrade } from '@prisma/client';

import { getVoteGrade, upsertVoteGradeTables } from './vote_grade';

vi.mock('#features/votes/server/cache.js', () => ({
  invalidateVoteCaches: vi.fn(),
}));

vi.mock('#lib/server/tasks/cache.js', () => ({
  invalidateTaskCaches: vi.fn(),
}));

vi.mock('#lib/server/database.js', () => ({
  default: {
    voteGrade: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    votedGradeCounter: {
      findMany: vi.fn(),
      update: vi.fn(),
      upsert: vi.fn(),
    },
    votedGradeStatistics: {
      upsert: vi.fn(),
    },
    task: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

import prisma from '#lib/server/database.js';
import { invalidateVoteCaches } from '#features/votes/server/cache.js';
import { invalidateTaskCaches } from '#lib/server/tasks/cache.js';

// ---------------------------------------------------------------------------
// Type aliases
// ---------------------------------------------------------------------------

type PrismaVoteGrade = Awaited<ReturnType<typeof prisma.voteGrade.findUnique>>;

// ---------------------------------------------------------------------------
// Mock helpers
// ---------------------------------------------------------------------------

function mockVoteGradeFindUnique(value: PrismaVoteGrade) {
  vi.mocked(prisma.voteGrade.findUnique).mockResolvedValue(value);
}

/** Creates a mock transaction client and wires prisma.$transaction to execute the callback with it. */
function setupTransaction() {
  const mockTx = {
    voteGrade: { findUnique: vi.fn(), upsert: vi.fn(), groupBy: vi.fn() },
    votedGradeCounter: { updateMany: vi.fn(), upsert: vi.fn(), findMany: vi.fn() },
    votedGradeStatistics: { upsert: vi.fn() },
    task: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    taskGradeAutoConfirmation: { create: vi.fn() },
    $queryRaw: vi.fn().mockResolvedValue([{ grade: TaskGrade.Q3 }]),
  };
  vi.mocked(prisma.$transaction).mockImplementation(async (callback: unknown) =>
    (callback as (tx: typeof mockTx) => Promise<unknown>)(mockTx),
  );
  return mockTx;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('getVoteGrade', () => {
  test('returns voted: false and grade: null when no vote record exists', async () => {
    mockVoteGradeFindUnique(null);

    const result = await getVoteGrade('user-1', 'abc001_a');

    expect(result).toEqual({ voted: false, grade: null });
  });

  test('returns voted: true and the stored grade when a vote record exists', async () => {
    mockVoteGradeFindUnique({
      id: 'vote-1',
      userId: 'user-1',
      taskId: 'abc001_a',
      grade: TaskGrade.Q5,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await getVoteGrade('user-1', 'abc001_a');

    expect(result).toEqual({ voted: true, grade: TaskGrade.Q5 });
  });

  test('queries with the correct userId and taskId', async () => {
    mockVoteGradeFindUnique(null);

    await getVoteGrade('user-42', 'abc123_d');

    expect(prisma.voteGrade.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_taskId: { userId: 'user-42', taskId: 'abc123_d' } },
      }),
    );
  });
});

describe('upsertVoteGradeTables', () => {
  test('exits early without any writes when vote grade is unchanged (idempotency)', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue({ grade: TaskGrade.Q5 });

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.votedGradeCounter.updateMany).not.toHaveBeenCalled();
    expect(tx.voteGrade.upsert).not.toHaveBeenCalled();
    expect(tx.votedGradeCounter.upsert).not.toHaveBeenCalled();
  });

  test('decrements the old grade counter when the user changes their vote', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue({ grade: TaskGrade.Q4 });
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.votedGradeCounter.findMany.mockResolvedValue([
      { grade: TaskGrade.Q5, count: 1 },
      { grade: TaskGrade.Q4, count: 0 },
    ]);

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    // Q4 (old grade) should be decremented
    expect(tx.votedGradeCounter.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { taskId: 'abc001_a', grade: TaskGrade.Q4, count: { gt: 0 } },
        data: { count: { decrement: 1 } },
      }),
    );
    // Q5 (new grade) should be incremented — confirms post-decrement state: Q5=1, Q4=0
    expect(tx.votedGradeCounter.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { taskId_grade: { taskId: 'abc001_a', grade: TaskGrade.Q5 } },
        update: { count: { increment: 1 } },
      }),
    );
    // Total = 1 vote (Q5:1 + Q4:0), below MIN_VOTES_FOR_STATISTICS (3) for non-PENDING task — statistics must not be updated
    expect(tx.votedGradeStatistics.upsert).not.toHaveBeenCalled();
  });

  test('upserts VoteGrade and increments counter for the new grade', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 1 }]);

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.voteGrade.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId_taskId: { userId: 'user-1', taskId: 'abc001_a' } },
        update: { grade: TaskGrade.Q5 },
      }),
    );
    expect(tx.votedGradeCounter.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { taskId_grade: { taskId: 'abc001_a', grade: TaskGrade.Q5 } },
        update: { count: { increment: 1 } },
      }),
    );
    // Total = 1 vote (Q5:1), below MIN_VOTES_FOR_STATISTICS (3) for non-PENDING task — statistics must not be updated
    expect(tx.votedGradeStatistics.upsert).not.toHaveBeenCalled();
  });

  test('upserts VotedGradeStatistics when total votes reaches 3 for non-PENDING task', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    // 3 votes all on Q5 → median = Q5
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 3 }]);
    tx.votedGradeStatistics.upsert.mockResolvedValue({});

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.votedGradeStatistics.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { taskId: 'abc001_a' },
        update: { grade: TaskGrade.Q5 },
      }),
    );
  });

  test('does not upsert VotedGradeStatistics when total votes is below 3 for non-PENDING task', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 2 }]);

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.votedGradeStatistics.upsert).not.toHaveBeenCalled();
  });

  test('upserts VotedGradeStatistics after 1 vote for PENDING task', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.voteGrade.groupBy.mockResolvedValue([{ grade: TaskGrade.Q5, _count: { _all: 1 } }]);
    tx.$queryRaw.mockResolvedValue([{ grade: TaskGrade.PENDING }]);
    tx.votedGradeStatistics.upsert.mockResolvedValue({});

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.votedGradeStatistics.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { taskId: 'abc001_a' },
        update: { grade: TaskGrade.Q5 },
      }),
    );
  });

  test('invalidates vote caches after successful write', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 1 }]);

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(invalidateVoteCaches).toHaveBeenCalledTimes(1);
  });

  test('does not invalidate vote caches when grade is unchanged (early return)', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue({ grade: TaskGrade.Q5 });

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(invalidateVoteCaches).not.toHaveBeenCalled();
  });

  test('leaves the official grade pending when a legacy counter overstates two voters', async () => {
    const tx = setupTransaction();
    tx.$queryRaw.mockResolvedValue([{ grade: TaskGrade.PENDING }]);
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.groupBy.mockResolvedValue([
      { grade: TaskGrade.Q9, _count: { _all: 1 } },
      { grade: TaskGrade.Q7, _count: { _all: 1 } },
    ]);
    tx.votedGradeCounter.findMany.mockResolvedValue([
      { grade: TaskGrade.Q9, count: 2 },
      { grade: TaskGrade.Q7, count: 1 },
    ]);

    await upsertVoteGradeTables('user-2', 'abc001_a', TaskGrade.Q7);

    expect(tx.task.updateMany).not.toHaveBeenCalled();
    expect(tx.taskGradeAutoConfirmation.create).not.toHaveBeenCalled();
    expect(invalidateTaskCaches).not.toHaveBeenCalled();
    expect(tx.votedGradeStatistics.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { grade: TaskGrade.Q8 } }),
    );
  });

  test('confirms the median of three vote records despite skewed counters', async () => {
    const tx = setupTransaction();
    tx.$queryRaw.mockResolvedValue([{ grade: TaskGrade.PENDING }]);
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.groupBy.mockResolvedValue([
      { grade: TaskGrade.Q9, _count: { _all: 1 } },
      { grade: TaskGrade.Q7, _count: { _all: 1 } },
      { grade: TaskGrade.Q5, _count: { _all: 1 } },
    ]);
    tx.votedGradeCounter.findMany.mockResolvedValue([
      { grade: TaskGrade.Q9, count: 5 },
      { grade: TaskGrade.Q7, count: 1 },
      { grade: TaskGrade.Q5, count: 1 },
    ]);

    await upsertVoteGradeTables('user-3', 'abc001_a', TaskGrade.Q5);

    expect(tx.task.updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { task_id: 'abc001_a', grade: TaskGrade.PENDING },
      data: { grade: TaskGrade.Q7 },
    });
    expect(tx.taskGradeAutoConfirmation.create).toHaveBeenCalledExactlyOnceWith({
      data: { taskId: 'abc001_a', grade: TaskGrade.Q7 },
    });
    expect(tx.voteGrade.groupBy).toHaveBeenCalledExactlyOnceWith({
      by: ['grade'],
      where: { taskId: 'abc001_a' },
      orderBy: { grade: 'asc' },
      _count: { _all: true },
    });
    expect(invalidateTaskCaches).toHaveBeenCalledTimes(1);
  });

  test('never changes an existing official grade', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 4 }]);

    await upsertVoteGradeTables('user-4', 'abc001_a', TaskGrade.Q5);

    expect(tx.task.updateMany).not.toHaveBeenCalled();
    expect(tx.taskGradeAutoConfirmation.create).not.toHaveBeenCalled();
  });

  test('does not trigger confirmation on an existing user changing their vote', async () => {
    const tx = setupTransaction();
    tx.$queryRaw.mockResolvedValue([{ grade: TaskGrade.PENDING }]);
    tx.voteGrade.findUnique.mockResolvedValue({ grade: TaskGrade.Q9 });
    tx.voteGrade.groupBy.mockResolvedValue([{ grade: TaskGrade.Q5, _count: { _all: 3 } }]);

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.task.updateMany).not.toHaveBeenCalled();
    expect(tx.taskGradeAutoConfirmation.create).not.toHaveBeenCalled();
  });

  test('leaves caches intact if creating the notification fails', async () => {
    const tx = setupTransaction();
    tx.$queryRaw.mockResolvedValue([{ grade: TaskGrade.PENDING }]);
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.groupBy.mockResolvedValue([{ grade: TaskGrade.Q5, _count: { _all: 3 } }]);
    tx.taskGradeAutoConfirmation.create.mockRejectedValue(new Error('notification insert failed'));

    await expect(upsertVoteGradeTables('user-3', 'abc001_a', TaskGrade.Q5)).rejects.toThrow(
      'notification insert failed',
    );

    expect(invalidateVoteCaches).not.toHaveBeenCalled();
    expect(invalidateTaskCaches).not.toHaveBeenCalled();
  });
});
