import { Cache } from '#lib/clients/cache.js';

import type { TaskWithVoteInfo } from '#features/votes/services/vote_statistics.js';
import type { VoteStatisticsMap } from '#features/votes/types/vote_result.js';

const VOTE_STATS_TTL_MS = 10 * 60 * 1000;
const VOTE_STATS_KEY = 'vote_grade_statistics';
const ALL_TASKS_WITH_VOTE_INFO_KEY = 'all_tasks_with_vote_info';

const voteStatsCache = new Cache<VoteStatisticsMap>(VOTE_STATS_TTL_MS);
const allTasksWithVoteInfoCache = new Cache<TaskWithVoteInfo[]>(VOTE_STATS_TTL_MS);

export function getCachedVoteStats(
  fetchFn: () => Promise<VoteStatisticsMap>,
): Promise<VoteStatisticsMap> {
  return voteStatsCache.getOrFetch(VOTE_STATS_KEY, fetchFn);
}

export function getCachedAllTasksWithVoteInfo(
  fetchFn: () => Promise<TaskWithVoteInfo[]>,
): Promise<TaskWithVoteInfo[]> {
  return allTasksWithVoteInfoCache.getOrFetch(ALL_TASKS_WITH_VOTE_INFO_KEY, fetchFn);
}

export function invalidateVoteCaches(): void {
  voteStatsCache.delete(VOTE_STATS_KEY);
  allTasksWithVoteInfoCache.delete(ALL_TASKS_WITH_VOTE_INFO_KEY);
}

export function disposeVoteCaches(): void {
  voteStatsCache.dispose();
  allTasksWithVoteInfoCache.dispose();
}
