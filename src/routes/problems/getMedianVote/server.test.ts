import { expect, test, vi } from 'vitest';

import { TaskGrade } from '@prisma/client';
import { getVoteGrade } from '#features/votes/services/vote_grade.js';
import {
  getVoteGradeStatisticsForTaskIds,
  getVoteStatsByTaskId,
} from '#features/votes/services/vote_statistics.js';
import { GET } from './+server';

vi.mock('#features/votes/services/vote_grade.js', () => ({
  getVoteGrade: vi.fn(),
}));

vi.mock('#features/votes/services/vote_statistics.js', () => ({
  getVoteGradeStatisticsForTaskIds: vi.fn(),
  getVoteStatsByTaskId: vi.fn(),
}));

test('returns the display grade immediately after the first vote', async () => {
  const taskId = 'abc259_a';
  vi.mocked(getVoteGrade).mockResolvedValue({ voted: true, grade: TaskGrade.Q5 });
  vi.mocked(getVoteStatsByTaskId).mockResolvedValue(null);
  vi.mocked(getVoteGradeStatisticsForTaskIds).mockResolvedValue(
    new Map([[taskId, { grade: TaskGrade.Q5 }]]),
  );
  const event = {
    url: new URL(`http://localhost/problems/getMedianVote?taskId=${taskId}`),
    locals: { auth: { validate: vi.fn().mockResolvedValue({ user: { userId: 'user-alice' } }) } },
  } as unknown as Parameters<typeof GET>[0];

  const response = await GET(event);

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ grade: TaskGrade.Q5 });
  expect(getVoteGradeStatisticsForTaskIds).toHaveBeenCalledWith([taskId]);
});
