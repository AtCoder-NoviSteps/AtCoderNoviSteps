import { describe, expect, test, vi } from 'vitest';

import { removeVoteGrade } from './vote_actions';
import { removeVoteGrade as removeStoredVoteGrade } from '../services/vote_grade';

vi.mock('../services/vote_grade', () => ({
  removeVoteGrade: vi.fn().mockResolvedValue({ success: true }),
  upsertVoteGradeTables: vi.fn(),
}));

function createLocals(loggedIn: boolean, isVerified: boolean): App.Locals {
  return {
    auth: {
      validate: vi.fn().mockResolvedValue(loggedIn ? { user: { userId: 'user-42' } } : null),
    },
    user: { is_validated: isVerified },
  } as unknown as App.Locals;
}

describe('removeVoteGrade', () => {
  test.each([
    { loggedIn: false, status: 401 },
    { loggedIn: true, status: 403 },
  ])('rejects an ineligible voter with status $status', async ({ loggedIn, status }) => {
    const result = await removeVoteGrade({
      locals: createLocals(loggedIn, false),
      data: { taskId: 'abc123_d' },
    });

    expect(result).toMatchObject({ status });
    expect(removeStoredVoteGrade).not.toHaveBeenCalled();
  });

  test("removes the verified session user's vote", async () => {
    expect(
      await removeVoteGrade({
        locals: createLocals(true, true),
        data: { taskId: 'abc123_d' },
      }),
    ).toEqual({ success: true });
    expect(removeStoredVoteGrade).toHaveBeenCalledExactlyOnceWith('user-42', 'abc123_d');
  });
});
