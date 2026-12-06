<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity';

  import type { TaskGrade, TaskResult } from '#lib/types/task.js';
  import { gradeDisplayModeStore } from '#features/votes/stores/grade_display_mode.svelte.js';
  import { compareByContestIdAndTaskId } from '#lib/utils/task.js';

  import TaskTable from '#features/tasks/components/contest-table/TaskTable.svelte';
  import ProblemListNavigation from '#features/tasks/components/ProblemListNavigation.svelte';
  import GradeDisplaySelector from '#features/votes/components/GradeDisplaySelector.svelte';
  import VotableGrade from '#features/votes/components/VotableGrade.svelte';
  import HeadingOne from '#lib/components/HeadingOne.svelte';

  let { data } = $props();
  const taskResults = $derived(data.taskResults.toSorted(compareByContestIdAndTaskId));
  const voteResults = $derived(
    new SvelteMap<string, { grade: TaskGrade | null }>(data.voteResults),
  );
  const gradeDisplayMode = $derived(gradeDisplayModeStore.mode);
</script>

<div class="container mx-auto w-5/6">
  <HeadingOne title="一覧表" />
  <ProblemListNavigation current="contest" />
  <div class="mx-4 flex justify-end">
    <GradeDisplaySelector />
  </div>
  <TaskTable {taskResults} isLoggedIn={data.isLoggedIn}>
    {#snippet gradeCell(taskResult: TaskResult)}
      <VotableGrade
        {taskResult}
        isLoggedIn={data.isLoggedIn}
        isAtCoderVerified={data.isAtCoderVerified}
        mode={gradeDisplayMode}
        voteGrade={voteResults.get(taskResult.task_id)?.grade}
        onVoteGradeChange={(taskId, grade) => voteResults.set(taskId, { grade })}
        defaultPadding={0.25}
        defaultWidth={6}
        reducedWidth={6}
      />
    {/snippet}
  </TaskTable>
</div>
