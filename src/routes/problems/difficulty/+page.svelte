<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  import DifficultyTable from '#features/tasks/components/difficulty-table/DifficultyTable.svelte';
  import ProblemListNavigation from '#features/tasks/components/ProblemListNavigation.svelte';
  import type { ContestTableProviderGroups } from '#features/tasks/utils/contest-table/contest_table_provider_groups.js';
  import {
    buildDifficultyContestGroupsUrl,
    parseDifficultyContestGroups,
  } from '#features/tasks/utils/difficulty_contest_group_url.js';
  import { toggleDifficultyContestGroup } from '#features/tasks/utils/difficulty_table.js';
  import MyGradePicker from '#features/votes/components/MyGradePicker.svelte';
  import HeadingOne from '#lib/components/HeadingOne.svelte';
  import type { TaskGrade, TaskResult } from '#lib/types/task.js';

  let { data } = $props();

  const currentUrl = $derived(page.shallow?.url ?? page.url);
  const currentSearch = $derived(currentUrl.search);
  const selectedContestGroups = $derived(
    parseDifficultyContestGroups(new URLSearchParams(currentSearch)),
  );
  let contestGroupNavigation = Promise.resolve();

  function updateContestGroup(group: ContestTableProviderGroups) {
    contestGroupNavigation = contestGroupNavigation
      .then(async () => {
        if (page.route.id !== '/problems/difficulty') {
          return;
        }

        const selection = toggleDifficultyContestGroup(selectedContestGroups, group);
        const url = buildDifficultyContestGroupsUrl(currentUrl, selection);
        await goto(resolve(`/problems/difficulty?${url.searchParams}${url.hash}`), {
          shallow: true,
          replace: true,
          state: page.state,
        });
      })
      .catch((error) => {
        console.error('Failed to update difficulty contest groups:', error);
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
