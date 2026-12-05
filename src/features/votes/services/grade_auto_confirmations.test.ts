import { expect, test, vi } from 'vitest';

import prisma from '#lib/server/database.js';
import { TaskGrade } from '#lib/types/task.js';

import {
  acknowledgeGradeAutoConfirmation,
  getUnacknowledgedGradeAutoConfirmations,
} from './grade_auto_confirmations';

vi.mock('#lib/server/database.js', () => ({
  default: {
    taskGradeAutoConfirmation: {
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

test('lists unacknowledged notifications with the originally confirmed grade', async () => {
  const confirmedAt = new Date('2026-11-30T18:00:00Z');
  const confirmation = {
    id: 'confirmation-1',
    taskId: 'abc431_a',
    grade: TaskGrade.Q7,
    confirmedAt,
    acknowledgedAt: null,
    task: { title: 'A. Robot' },
  };
  vi.mocked(prisma.taskGradeAutoConfirmation.findMany).mockResolvedValue([confirmation]);

  await expect(getUnacknowledgedGradeAutoConfirmations()).resolves.toEqual([confirmation]);
  expect(prisma.taskGradeAutoConfirmation.findMany).toHaveBeenCalledWith({
    where: { acknowledgedAt: null },
    orderBy: [{ confirmedAt: 'desc' }, { id: 'desc' }],
    include: { task: { select: { title: true } } },
  });
});

test('acknowledges a notification without moving its acknowledgement time on retry', async () => {
  const update = vi.mocked(prisma.taskGradeAutoConfirmation.updateMany);
  update.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });

  await expect(acknowledgeGradeAutoConfirmation('confirmation-1')).resolves.toBe(true);
  await expect(acknowledgeGradeAutoConfirmation('confirmation-1')).resolves.toBe(false);

  expect(update).toHaveBeenCalledTimes(2);
  for (const [query] of update.mock.calls) {
    expect(query).toEqual({
      where: { id: 'confirmation-1', acknowledgedAt: null },
      data: { acknowledgedAt: expect.any(Date) },
    });
  }
});
