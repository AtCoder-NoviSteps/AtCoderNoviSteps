import { beforeEach, expect, test, vi } from 'vitest';

import { validateAdminAccess } from '#features/auth/services/admin_access.js';
import {
  acknowledgeGradeAutoConfirmation,
  getUnacknowledgedGradeAutoConfirmations,
} from '#features/votes/services/grade_auto_confirmations.js';
import { getAllTasksWithVoteInfo } from '#features/votes/services/vote_statistics.js';
import { TaskGrade } from '#lib/types/task.js';

import { actions, load } from './+page.server';

vi.mock('#features/auth/services/admin_access.js', () => ({
  validateAdminAccess: vi.fn(),
}));

vi.mock('#features/votes/services/grade_auto_confirmations.js', () => ({
  acknowledgeGradeAutoConfirmation: vi.fn(),
  getUnacknowledgedGradeAutoConfirmations: vi.fn(),
}));

vi.mock('#features/votes/services/vote_statistics.js', () => ({
  getAllTasksWithVoteInfo: vi.fn(),
}));

vi.mock('#lib/services/tasks.js', () => ({
  updateTask: vi.fn(),
}));

function makeLoadEvent(): Parameters<typeof load>[0] {
  return {
    locals: {},
    url: new URL('https://example.test/tasks/grade'),
  } as Parameters<typeof load>[0];
}

function makeAcknowledgementEvent(id: string): Parameters<(typeof actions)[string]>[0] {
  return {
    locals: {},
    request: new Request('https://example.test/tasks/grade?/acknowledgeAutoConfirmation', {
      method: 'POST',
      body: new URLSearchParams({ id }),
    }),
  } as Parameters<(typeof actions)[string]>[0];
}

beforeEach(() => {
  vi.mocked(validateAdminAccess).mockResolvedValue(undefined);
  vi.mocked(getAllTasksWithVoteInfo).mockResolvedValue([]);
});

test('loads fresh task rows after reading pending alerts for an administrator', async () => {
  const confirmation = {
    id: 'confirmation-1',
    taskId: 'abc431_a',
    grade: TaskGrade.Q7,
    confirmedAt: new Date('2026-11-30T18:00:00Z'),
    acknowledgedAt: null,
    task: { title: 'A. Robot' },
  };
  let alertsRead = false;
  vi.mocked(getUnacknowledgedGradeAutoConfirmations).mockImplementation(async () => {
    await Promise.resolve();
    alertsRead = true;
    return [confirmation];
  });
  vi.mocked(getAllTasksWithVoteInfo).mockImplementation(async () => {
    expect(alertsRead).toBe(true);
    return [];
  });

  await expect(load(makeLoadEvent())).resolves.toEqual({
    tasks: [],
    confirmations: [confirmation],
  });
  expect(getAllTasksWithVoteInfo).toHaveBeenCalledExactlyOnceWith({ fresh: true });
});

test('denies notification access and acknowledgement to non-admin users', async () => {
  const denied = new Error('admin access required');
  vi.mocked(validateAdminAccess).mockRejectedValue(denied);

  await expect(load(makeLoadEvent())).rejects.toBe(denied);
  await expect(
    actions.acknowledgeAutoConfirmation(makeAcknowledgementEvent('confirmation-1')),
  ).rejects.toBe(denied);

  expect(getUnacknowledgedGradeAutoConfirmations).not.toHaveBeenCalled();
  expect(getAllTasksWithVoteInfo).not.toHaveBeenCalled();
  expect(acknowledgeGradeAutoConfirmation).not.toHaveBeenCalled();
});

test('acknowledges the notification selected by an administrator', async () => {
  vi.mocked(acknowledgeGradeAutoConfirmation).mockResolvedValue(true);

  await expect(
    actions.acknowledgeAutoConfirmation(makeAcknowledgementEvent('confirmation-1')),
  ).resolves.toEqual({ success: true });
  expect(acknowledgeGradeAutoConfirmation).toHaveBeenCalledExactlyOnceWith('confirmation-1');
});

test('rejects an empty notification id', async () => {
  await expect(
    actions.acknowledgeAutoConfirmation(makeAcknowledgementEvent(' ')),
  ).resolves.toMatchObject({
    status: 400,
  });
  expect(acknowledgeGradeAutoConfirmation).not.toHaveBeenCalled();
});
