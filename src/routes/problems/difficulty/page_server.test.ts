import { afterEach, describe, expect, test, vi } from 'vitest';

import { getVoteGradesByUser } from '#features/votes/services/vote_grade.js';
import { getTaskResults, getTasksWithTagIds } from '#lib/services/task_results.js';
import { TaskGrade, type TaskResults } from '#lib/types/task.js';

import { load } from './+page.server';

vi.mock('#features/votes/services/vote_grade.js', () => ({
  getVoteGradesByUser: vi.fn(),
}));

vi.mock('#features/votes/actions/vote_actions.js', () => ({
  voteAbsoluteGrade: vi.fn(),
  removeVoteGrade: vi.fn(),
}));

vi.mock('#lib/services/task_results.js', () => ({
  getTaskResults: vi.fn().mockResolvedValue([]),
  getTasksWithTagIds: vi.fn().mockResolvedValue([]),
}));

function createEvent(userId?: string, search = '') {
  const setHeaders = vi.fn();
  const event = {
    locals: {
      auth: { validate: vi.fn().mockResolvedValue(userId ? { user: { userId } } : null) },
      user: userId ? { is_validated: true } : undefined,
    },
    url: new URL(`https://novisteps.example/problems/difficulty${search}`),
    setHeaders,
  } as unknown as Parameters<typeof load>[0];
  return { event, setHeaders };
}

describe('difficulty table load', () => {
  afterEach(() => vi.restoreAllMocks());

  test('loads no personal votes for anonymous requests', async () => {
    const { event } = createEvent();

    expect(await load(event)).toMatchObject({
      myGrades: new Map(),
      isLoggedIn: false,
      isAtCoderVerified: false,
    });
    expect(getVoteGradesByUser).not.toHaveBeenCalled();
    expect(getTaskResults).toHaveBeenCalledExactlyOnceWith(undefined);
  });

  test("loads the session user's grades without using a shared cache", async () => {
    const { event, setHeaders } = createEvent('user-42', '?tagIds=sorting');
    vi.mocked(getVoteGradesByUser).mockResolvedValue(new Map([['abc315_a', TaskGrade.Q6]]));

    expect(await load(event)).toMatchObject({
      myGrades: new Map([['abc315_a', TaskGrade.Q6]]),
      isLoggedIn: true,
      isAtCoderVerified: true,
    });
    expect(getVoteGradesByUser).toHaveBeenCalledExactlyOnceWith('user-42');
    expect(getTasksWithTagIds).toHaveBeenCalledExactlyOnceWith('sorting', 'user-42');
    expect(setHeaders).toHaveBeenCalledWith({ 'cache-control': 'private, no-store' });
  });

  test('loads tasks when personal grades cannot be loaded', async () => {
    const { event } = createEvent('user-42');
    const taskResults: TaskResults = [
      {
        contest_id: 'abc315',
        task_table_index: 'A',
        task_id: 'abc315_a',
        title: 'tcdr',
        grade: TaskGrade.Q10,
        user_id: undefined,
        status_name: 'ns',
        status_id: '4',
        submission_status_image_path: 'ns.png',
        submission_status_label_name: '未挑戦',
        is_ac: false,
        updated_at: new Date(0),
      },
    ];
    const failure = new Error('Vote grades unavailable');
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(getTaskResults).mockResolvedValueOnce(taskResults);
    vi.mocked(getVoteGradesByUser).mockRejectedValueOnce(failure);

    expect(await load(event)).toMatchObject({
      taskResults,
      myGrades: new Map(),
      isLoggedIn: true,
    });
    expect(logError).toHaveBeenCalledWith(expect.any(String), failure);
  });

  test('propagates failures to load tasks', async () => {
    const { event } = createEvent('user-42');
    const failure = new Error('Tasks unavailable');
    vi.mocked(getTaskResults).mockRejectedValueOnce(failure);
    vi.mocked(getVoteGradesByUser).mockResolvedValueOnce(new Map());

    await expect(load(event)).rejects.toThrow(failure);
  });
});
