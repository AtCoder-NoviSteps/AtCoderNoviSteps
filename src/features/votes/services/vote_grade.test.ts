import { describe, test, expect, vi } from 'vitest';

import { TaskGrade } from '@prisma/client';

import {
  getVoteGrade,
  getVoteGradesByUser,
  removeVoteGrade,
  upsertVoteGradeTables,
} from './vote_grade';

vi.mock('#features/votes/server/cache.js', () => ({
  invalidateVoteCaches: vi.fn(),
}));

vi.mock('#lib/server/database.js', () => ({
  default: {
    voteGrade: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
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
    $transaction: vi.fn(),
  },
}));

import prisma from '#lib/server/database.js';
import { invalidateVoteCaches } from '#features/votes/server/cache.js';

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
    voteGrade: { findUnique: vi.fn(), upsert: vi.fn(), delete: vi.fn() },
    votedGradeCounter: { updateMany: vi.fn(), upsert: vi.fn(), findMany: vi.fn() },
    votedGradeStatistics: { upsert: vi.fn(), deleteMany: vi.fn() },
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

describe('getVoteGradesByUser', () => {
  test("loads only the requested user's task grades in one query", async () => {
    vi.mocked(prisma.voteGrade.findMany).mockResolvedValue([
      {
        taskId: 'abc123_d',
        grade: TaskGrade.Q5,
        userId: 'user-42',
        id: 'vote-42',
        createdAt: new Date(0),
        updatedAt: new Date(0),
      },
    ]);

    expect(await getVoteGradesByUser('user-42')).toEqual(new Map([['abc123_d', TaskGrade.Q5]]));
    expect(prisma.voteGrade.findMany).toHaveBeenCalledExactlyOnceWith({
      where: { userId: 'user-42' },
      select: { taskId: true, grade: true },
    });
  });
});

describe.each([
  {
    name: 'upsertVoteGradeTables',
    write: () => upsertVoteGradeTables('user-42', 'abc123_d', TaskGrade.Q5),
  },
  { name: 'removeVoteGrade', write: () => removeVoteGrade('user-42', 'abc123_d') },
])('$name', ({ write }) => {
  test('locks the task row before reading the vote', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.votedGradeCounter.findMany.mockResolvedValue([]);

    await write();

    const [sqlParts] = tx.$queryRaw.mock.calls[0] as [TemplateStringsArray];
    expect(sqlParts.join('')).toContain('FOR NO KEY UPDATE');
    expect(tx.$queryRaw).toHaveBeenCalledBefore(tx.voteGrade.findUnique);
  });

  test('throws without any writes when the task does not exist', async () => {
    const tx = setupTransaction();
    tx.$queryRaw.mockResolvedValue([]);

    await expect(write()).rejects.toThrow('Task not found.');

    expect(tx.voteGrade.findUnique).not.toHaveBeenCalled();
    expect(invalidateVoteCaches).not.toHaveBeenCalled();
  });
});

describe('removeVoteGrade', () => {
  test("removes only the caller's vote and recomputes the median", async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue({ grade: TaskGrade.Q8 });
    tx.votedGradeCounter.findMany.mockResolvedValue([
      { grade: TaskGrade.Q8, count: 0 },
      { grade: TaskGrade.Q7, count: 2 },
      { grade: TaskGrade.Q6, count: 1 },
    ]);

    await removeVoteGrade('user-42', 'abc123_d');

    expect(tx.$queryRaw).toHaveBeenCalledBefore(tx.voteGrade.findUnique);
    expect(tx.voteGrade.delete).toHaveBeenCalledExactlyOnceWith({
      where: { userId_taskId: { userId: 'user-42', taskId: 'abc123_d' } },
    });
    expect(tx.votedGradeCounter.updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { taskId: 'abc123_d', grade: TaskGrade.Q8, count: { gt: 0 } },
      data: { count: { decrement: 1 } },
    });
    expect(tx.votedGradeStatistics.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { taskId: 'abc123_d' }, update: { grade: TaskGrade.Q7 } }),
    );
    expect(invalidateVoteCaches).toHaveBeenCalledTimes(1);
  });

  test.each([
    { officialGrade: TaskGrade.Q3, remainingVotes: 2 },
    { officialGrade: TaskGrade.PENDING, remainingVotes: 0 },
  ])(
    'removes statistics below threshold for $officialGrade tasks',
    async ({ officialGrade, remainingVotes }) => {
      const tx = setupTransaction();
      tx.$queryRaw.mockResolvedValue([{ grade: officialGrade }]);
      tx.voteGrade.findUnique.mockResolvedValue({ grade: TaskGrade.Q7 });
      tx.votedGradeCounter.findMany.mockResolvedValue([
        { grade: TaskGrade.Q7, count: remainingVotes },
      ]);

      await removeVoteGrade('user-42', 'abc123_d');

      expect(tx.votedGradeStatistics.deleteMany).toHaveBeenCalledExactlyOnceWith({
        where: { taskId: 'abc123_d' },
      });
      expect(tx.votedGradeStatistics.upsert).not.toHaveBeenCalled();
    },
  );

  test('leaves counters unchanged on repeated removal', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);

    expect(await removeVoteGrade('user-42', 'abc123_d')).toEqual({ success: true });

    expect(tx.voteGrade.delete).not.toHaveBeenCalled();
    expect(tx.votedGradeCounter.updateMany).not.toHaveBeenCalled();
    expect(tx.votedGradeStatistics.deleteMany).not.toHaveBeenCalled();
    expect(invalidateVoteCaches).not.toHaveBeenCalled();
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

  test('removes VotedGradeStatistics when total votes is below 3 for non-PENDING task', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 2 }]);

    await upsertVoteGradeTables('user-1', 'abc001_a', TaskGrade.Q5);

    expect(tx.votedGradeStatistics.upsert).not.toHaveBeenCalled();
    expect(tx.votedGradeStatistics.deleteMany).toHaveBeenCalledExactlyOnceWith({
      where: { taskId: 'abc001_a' },
    });
  });

  test('upserts VotedGradeStatistics after 1 vote for PENDING task', async () => {
    const tx = setupTransaction();
    tx.voteGrade.findUnique.mockResolvedValue(null);
    tx.voteGrade.upsert.mockResolvedValue({});
    tx.votedGradeCounter.upsert.mockResolvedValue({});
    tx.votedGradeCounter.findMany.mockResolvedValue([{ grade: TaskGrade.Q5, count: 1 }]);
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
});
