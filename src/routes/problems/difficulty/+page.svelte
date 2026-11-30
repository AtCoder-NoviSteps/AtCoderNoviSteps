<script lang="ts">
  import DifficultyTable from '#features/tasks/components/difficulty-table/DifficultyTable.svelte';
  import ProblemListNavigation from '#features/tasks/components/ProblemListNavigation.svelte';
  import MyGradePicker from '#features/votes/components/MyGradePicker.svelte';
  import HeadingOne from '#lib/components/HeadingOne.svelte';
  import type { TaskGrade, TaskResult } from '#lib/types/task.js';

  let { data } = $props();
</script>

<div class="container mx-auto w-5/6">
  <HeadingOne title="一覧表" />
  <ProblemListNavigation current="difficulty" />

  <DifficultyTable
    taskResults={data.taskResults}
    myGrades={data.myGrades}
    isLoggedIn={data.isLoggedIn}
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
