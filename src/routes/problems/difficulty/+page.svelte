<script lang="ts">
  import { untrack } from 'svelte';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  import DifficultyTable from '#features/tasks/components/difficulty-table/DifficultyTable.svelte';
  import ProblemListNavigation from '#features/tasks/components/ProblemListNavigation.svelte';
  import type { ContestTableProviderGroups } from '#features/tasks/utils/contest-table/contest_table_provider_groups.js';
  import {
    buildDifficultyContestGroupsUrl,
    CONTEST_GROUPS_PARAMETER,
    parseDifficultyContestGroups,
    resolveDifficultyContestGroupsSync,
  } from '#features/tasks/utils/difficulty_contest_group_url.js';
  import { toggleDifficultyContestGroup } from '#features/tasks/utils/difficulty_table.js';
  import MyGradePicker from '#features/votes/components/MyGradePicker.svelte';
  import HeadingOne from '#lib/components/HeadingOne.svelte';
  import type { TaskGrade, TaskResult } from '#lib/types/task.js';

  const CONTEST_GROUPS_STORAGE_KEY = 'difficulty-last-contest-groups';

  let { data } = $props();

  const currentUrl = $derived(page.shallow?.url ?? page.url);
  const currentSearch = $derived(currentUrl.search);
  const selectedContestGroups = $derived(
    parseDifficultyContestGroups(new URLSearchParams(currentSearch)),
  );
  let contestGroupNavigation = Promise.resolve();

  // The layout may mount this page after the cross-route afterNavigate callbacks have run.
  $effect(() => {
    if (page.route.id !== '/problems/difficulty') {
      return;
    }

    try {
      const savedValue = sessionStorage.getItem(CONTEST_GROUPS_STORAGE_KEY);
      const update = resolveDifficultyContestGroupsSync(currentUrl.searchParams, savedValue);

      if (update === null) {
        return;
      }

      if (update.action === 'save') {
        sessionStorage.setItem(CONTEST_GROUPS_STORAGE_KEY, update.value);
        return;
      }

      const url = new URL(currentUrl.href);
      url.searchParams.set(CONTEST_GROUPS_PARAMETER, update.value);
      untrack(() => void replaceContestGroupsUrl(url));
    } catch (error) {
      console.warn('Failed to access saved difficulty contest groups:', error);
    }
  });

  function replaceContestGroupsUrl(url: URL) {
    return goto(resolve(`/problems/difficulty?${url.searchParams}${url.hash}`), {
      shallow: true,
      replace: true,
      state: page.state,
    }).catch((error) => {
      console.error('Failed to update difficulty contest groups:', error);
    });
  }

  function updateContestGroup(group: ContestTableProviderGroups) {
    contestGroupNavigation = contestGroupNavigation.then(() => {
      if (page.route.id !== '/problems/difficulty') {
        return;
      }

      const selection = toggleDifficultyContestGroup(selectedContestGroups, group);
      return replaceContestGroupsUrl(buildDifficultyContestGroupsUrl(currentUrl, selection));
    });
  }
</script>

<div class="container mx-auto w-5/6">
  <HeadingOne title="一覧表" />
  <ProblemListNavigation current="difficulty" />

  <DifficultyTable
    taskResults={data.taskResults}
    myGrades={data.myGrades}
    isLoggedIn={data.isLoggedIn}
    {selectedContestGroups}
    onContestGroupToggle={updateContestGroup}
    {gradeCell}
  />
</div>

{#snippet gradeCell(taskResult: TaskResult, myGrade: TaskGrade | null)}
  <MyGradePicker
    {taskResult}
    {myGrade}
    isLoggedIn={data.isLoggedIn}
    isAtCoderVerified={data.isAtCoderVerified}
  />
{/snippet}
