import { Cache } from '#lib/clients/cache.js';

import type { TaskWithVoteInfo } from '#features/votes/services/vote_statistics.js';

const VOTE_STATS_TTL_MS = 10 * 60 * 1000;
const ALL_TASKS_WITH_VOTE_INFO_KEY = 'all_tasks_with_vote_info';

const allTasksWithVoteInfoCache = new Cache<TaskWithVoteInfo[]>(VOTE_STATS_TTL_MS);

export function getCachedAllTasksWithVoteInfo(
  fetchFn: () => Promise<TaskWithVoteInfo[]>,
): Promise<TaskWithVoteInfo[]> {
  return allTasksWithVoteInfoCache.getOrFetch(ALL_TASKS_WITH_VOTE_INFO_KEY, fetchFn);
}

export function invalidateVoteCaches(): void {
  allTasksWithVoteInfoCache.delete(ALL_TASKS_WITH_VOTE_INFO_KEY);
}

export function disposeVoteCaches(): void {
  allTasksWithVoteInfoCache.dispose();
}
