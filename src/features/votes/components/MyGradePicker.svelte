<script lang="ts">
  import { enhance, type SubmitFunction } from '$app/forms';
  import { resolve } from '$app/paths';
  import { Button, Modal } from 'flowbite-svelte';

  import GradeLabel from '#lib/components/GradeLabel.svelte';
  import { TaskGrade, type TaskResult } from '#lib/types/task.js';
  import { getTaskGradeLabel } from '#lib/utils/task.js';

  import { getDifficultyVoteGrades } from '../utils/difficulty_vote_grades';

  interface Props {
    taskResult: TaskResult;
    myGrade: TaskGrade | null;
    isLoggedIn: boolean;
    isAtCoderVerified: boolean;
  }

  let { taskResult, myGrade, isLoggedIn, isAtCoderVerified }: Props = $props();
  let isOpen = $state(false);
  let isSubmitting = $state(false);
  let errorMessage = $state('');

  const choices = $derived(getDifficultyVoteGrades(taskResult.grade));

  function openPicker() {
    errorMessage = '';
    isOpen = true;
  }

  const submitVote: SubmitFunction = ({ cancel }) => {
    if (isSubmitting) {
      cancel();
      return;
    }

    isSubmitting = true;
    return async ({ result, update }) => {
      try {
        if (result.type === 'success') {
          await update({ reset: false, navigate: false });
          isOpen = false;
        } else {
          errorMessage = '投票を保存できませんでした。';
        }
      } finally {
        isSubmitting = false;
      }
    };
  };
</script>

{#if isLoggedIn && isAtCoderVerified}
  <button
    type="button"
    class="rounded-md hover:ring-2 hover:ring-primary-400 focus-visible:ring-2 focus-visible:ring-primary-500"
    aria-haspopup="dialog"
    aria-label={`${taskResult.title} のMyグレードを変更（${myGrade ? getTaskGradeLabel(myGrade) : '未投票'}）`}
    onclick={openPicker}
  >
    <GradeLabel taskGrade={myGrade ?? TaskGrade.PENDING} />
  </button>

  <Modal
    bind:open={isOpen}
    size="sm"
    title="Myグレードを変更"
    aria-label="Myグレードを変更"
    focustrap
    permanent={isSubmitting}
  >
    <div class="mb-3 flex items-center justify-between gap-3">
      <p class="font-medium">{taskResult.title}</p>
      <a
        href={resolve('/votes/[slug]', { slug: taskResult.task_id })}
        class="shrink-0 py-2 text-sm font-medium text-primary-600 hover:underline dark:text-primary-500"
      >
        詳細
      </a>
    </div>
    <form method="POST" action="?/voteAbsoluteGrade" {@attach enhance(submitVote)}>
      <input type="hidden" name="taskId" value={taskResult.task_id} />

      <div class="flex flex-wrap gap-2">
        {#each choices as grade (grade)}
          <Button
            type="submit"
            name="grade"
            value={grade}
            color={myGrade === grade ? 'primary' : 'alternative'}
            size="sm"
            aria-pressed={myGrade === grade}
            disabled={isSubmitting}
          >
            {getTaskGradeLabel(grade)}
          </Button>
        {/each}
      </div>

      {#if myGrade}
        <Button
          class="mt-4"
          type="submit"
          formaction="?/removeVoteGrade"
          color="alternative"
          size="sm"
          disabled={isSubmitting}
        >
          投票を取り消す
        </Button>
      {/if}

      {#if errorMessage}
        <p role="alert" class="mt-4 text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
      {/if}
    </form>
  </Modal>
{:else}
  <GradeLabel taskGrade={myGrade ?? TaskGrade.PENDING} />
{/if}
