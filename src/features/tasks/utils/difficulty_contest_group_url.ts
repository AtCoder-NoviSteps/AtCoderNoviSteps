import {
  contestTableProviderGroups,
  type ContestTableProviderGroups,
} from './contest-table/contest_table_provider_groups';

export const CONTEST_GROUPS_PARAMETER = 'contestGroups';
const contestGroupKeys = Object.keys(contestTableProviderGroups) as ContestTableProviderGroups[];
const defaultContestGroups: ContestTableProviderGroups[] = [
  'abc319Onwards',
  'fromAbc212ToAbc318',
  'fromAbc126ToAbc211',
  'fromAbc042ToAbc125',
  'fromAbc001ToAbc041',
];

/** An absent query parameter uses the defaults; an empty value deselects every group. */
export function parseDifficultyContestGroups(
  params: Pick<URLSearchParams, 'get'>,
): Set<ContestTableProviderGroups> {
  const selected = new Set(
    params.get(CONTEST_GROUPS_PARAMETER)?.split(',') ?? defaultContestGroups,
  );
  return new Set(contestGroupKeys.filter((group) => selected.has(group)));
}

export function buildDifficultyContestGroupsUrl(
  url: Pick<URL, 'href'>,
  groups: ReadonlySet<ContestTableProviderGroups>,
): URL {
  const updatedUrl = new URL(url.href);
  const selected = contestGroupKeys.filter((group) => groups.has(group));
  updatedUrl.searchParams.set(CONTEST_GROUPS_PARAMETER, selected.join(','));
  return updatedUrl;
}

export function resolveDifficultyContestGroupsSync(
  params: Pick<URLSearchParams, 'get'>,
  savedValue: string | null,
): { action: 'save' | 'restore'; value: string } | null {
  const urlValue = params.get(CONTEST_GROUPS_PARAMETER);

  if (urlValue !== null) {
    return { action: 'save', value: urlValue };
  }

  if (savedValue !== null) {
    return { action: 'restore', value: savedValue };
  }

  return null;
}
