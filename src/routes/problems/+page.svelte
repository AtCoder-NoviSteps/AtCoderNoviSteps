<script lang="ts">
  import TaskTable from '#features/tasks/components/contest-table/TaskTable.svelte';
  import ProblemListNavigation from '#features/tasks/components/ProblemListNavigation.svelte';
  import HeadingOne from '#lib/components/HeadingOne.svelte';
  import { compareByContestIdAndTaskId } from '#lib/utils/task.js';

  let { data } = $props();
  const taskResults = $derived(data.taskResults.toSorted(compareByContestIdAndTaskId));
</script>

<div class="container mx-auto w-5/6">
  <HeadingOne title="一覧表" />
  <ProblemListNavigation current="contest" />
  <TaskTable
    {taskResults}
    isLoggedIn={data.isLoggedIn}
    isAtCoderVerified={data.isAtCoderVerified}
    voteResults={data.voteResults}
  />
</div>
