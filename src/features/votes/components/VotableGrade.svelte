<script lang="ts">
  import { tick } from 'svelte';
  import { enhance, type SubmitFunction } from '$app/forms';
  import { resolve } from '$app/paths';

  import { Dropdown, DropdownItem, DropdownDivider } from 'flowbite-svelte';
  import Check from '@lucide/svelte/icons/check';

  import { TaskGrade, type TaskResult } from '#lib/types/task.js';
  import { errorMessageStore } from '#lib/stores/error_message.js';
  import {
    fetchMyVote,
    submitVote,
    fetchMedianVote,
  } from '#features/votes/internal_clients/vote_grade.js';

  import { getTaskGradeLabel } from '#lib/utils/task.js';
  import {
    getGradeForDisplayMode,
    gradeDisplayModeLabels,
    nonPendingGrades,
    type GradeDisplayMode,
  } from '#features/votes/utils/grade_options.js';
  import { calcCenteredScrollTop } from '#features/votes/utils/grade_scroll_position.js';
  import { EDIT_PROFILE_PAGE } from '#lib/constants/navbar-links.js';

  import GradeLabel from '#lib/components/GradeLabel.svelte';
  import InputFieldWrapper from '#lib/components/InputFieldWrapper.svelte';

  interface Props {
    taskResult: TaskResult;
    isLoggedIn: boolean;
    isAtCoderVerified: boolean;
    mode: GradeDisplayMode;
    voteGrade?: TaskGrade | null;
    onVoteGradeChange?: (taskId: string, grade: TaskGrade | null) => void;
    defaultPadding?: number;
    defaultWidth?: number;
    reducedWidth?: number;
  }

  let {
    taskResult,
    isLoggedIn,
    isAtCoderVerified,
    mode,
    voteGrade,
    onVoteGradeChange,
    defaultPadding = 1,
    defaultWidth = 10,
    reducedWidth = 8,
  }: Props = $props();

  let latestMedianGrade = $derived(voteGrade ?? null);
  const displayGrade = $derived(getGradeForDisplayMode(mode, taskResult.grade, latestMedianGrade));
  const displayLabel = $derived(
    displayGrade === TaskGrade.PENDING ? '−' : getTaskGradeLabel(displayGrade),
  );

  const componentId = $props.id();

  const editProfileHref = `${resolve(EDIT_PROFILE_PAGE)}?tab=atcoder`;

  let selectedVoteGrade = $state<TaskGrade>();
  let formElement = $state<HTMLFormElement | undefined>(undefined);

  let isOpening = $state(false);
  let votedGrade = $state<TaskGrade | null>(null);
  // Only a newer vote aborts: unmounting must not, so the page still receives the grade.
  let voteAbortController: AbortController | null = null;

  let gradeListContainer = $state<HTMLElement | undefined>(undefined);

  $effect(() => {
    if (!gradeListContainer || taskResult.grade === TaskGrade.PENDING) {
      return;
    }

    const container = gradeListContainer;
    const targetIndex = nonPendingGrades.findIndex((grade) => grade === taskResult.grade);

    if (targetIndex < 0) {
      return;
    }

    // Defer via RAF: Flowbite's showPopover() is also RAF-scheduled (onintrostart),
    // and since it was registered first, it fires before this RAF so scrollHeight is non-zero.
    const rafId = requestAnimationFrame(() => {
      container.scrollTop = calcCenteredScrollTop(
        nonPendingGrades.length,
        targetIndex,
        container.scrollHeight,
        container.clientHeight,
      );
    });

    return () => cancelAnimationFrame(rafId);
  });

  async function onTriggerClick() {
    if (!isLoggedIn || !isAtCoderVerified || isOpening) {
      return;
    }
    isOpening = true;
    try {
      votedGrade = await fetchMyVote(taskResult.task_id);
    } catch (err) {
      console.error(err);
    } finally {
      isOpening = false;
    }
  }

  async function handleClick(grade: TaskGrade): Promise<void> {
    voteAbortController?.abort();
    const controller = new AbortController();
    voteAbortController = controller;
    selectedVoteGrade = grade;
    await tick();
    if (!controller.signal.aborted) {
      formElement?.requestSubmit();
    }
  }

  const FAILED_TO_UPDATE_VOTE_STATUS = '投票状況の更新に失敗しました。もう一度試してください。';

  const handleSubmit: SubmitFunction = async ({ formData, action, cancel }) => {
    cancel();
    const signal = voteAbortController?.signal;
    const grade = selectedVoteGrade;
    const taskId = taskResult.task_id;

    try {
      const succeeded = await submitVote(action, formData, signal);
      if (signal?.aborted) {
        return;
      }

      if (!succeeded) {
        throw new Error('Vote failed');
      }

      votedGrade = grade ?? null;
      const medianGrade = await fetchMedianVote(taskId, signal);
      if (!signal?.aborted && medianGrade !== undefined) {
        latestMedianGrade = medianGrade;
        onVoteGradeChange?.(taskId, medianGrade);
      }
    } catch (error) {
      console.error('Failed to update vote:', error);
      errorMessageStore.setAndClearAfterTimeout(FAILED_TO_UPDATE_VOTE_STATUS, 10000);
    } finally {
      if (!signal?.aborted) {
        selectedVoteGrade = undefined;
      }
    }
  };
</script>

<button
  id={`update-grade-dropdown-trigger-${componentId}`}
  class="relative group shrink-0 cursor-pointer"
  type="button"
  aria-label={`${gradeDisplayModeLabels[mode]} ${displayLabel}、${taskResult.title}に投票`}
  onclick={onTriggerClick}
>
  <GradeLabel taskGrade={displayGrade} {defaultPadding} {defaultWidth} {reducedWidth} />
  <span
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 rounded-lg bg-gray-200 dark:bg-gray-700 mix-blend-multiply opacity-0 transition-opacity duration-150 group-hover:opacity-100"
  ></span>
</button>

<!-- Dropdown Menu -->
{#if isLoggedIn && isAtCoderVerified}
  <Dropdown
    triggeredBy={`#update-grade-dropdown-trigger-${componentId}`}
    simple
    class="w-44 z-50 border border-gray-200 dark:border-gray-100 py-1"
  >
    <DropdownItem href={resolve('/votes/[slug]', { slug: taskResult.task_id })} class="rounded-md">
      詳細
    </DropdownItem>
    <DropdownDivider />
    <div bind:this={gradeListContainer} class="h-44 overflow-y-auto">
      {#each nonPendingGrades as grade (grade)}
        <DropdownItem
          onclick={() => handleClick(grade)}
          aria-pressed={votedGrade === grade}
          class="rounded-md"
        >
          <div
            class="flex items-center w-full gap-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          >
            <span class="flex-1">{getTaskGradeLabel(grade)}</span>
            {#if votedGrade === grade}
              <Check class="w-4 h-4 shrink-0 text-primary-600 dark:text-gray-300" strokeWidth={3} />
            {/if}
          </div>
        </DropdownItem>
      {/each}
    </div>
  </Dropdown>
{:else if isLoggedIn}
  <!-- Logged in but not AtCoder-verified: prompt user to complete verification -->
  <Dropdown
    triggeredBy={`#update-grade-dropdown-trigger-${componentId}`}
    simple
    class="w-48 z-50 border border-gray-200 dark:border-gray-100"
  >
    <DropdownItem
      href={editProfileHref}
      class="rounded-md text-sm text-yellow-700 dark:text-yellow-300"
    >
      AtCoder認証が必要です
    </DropdownItem>
  </Dropdown>
{:else}
  <Dropdown
    triggeredBy={`#update-grade-dropdown-trigger-${componentId}`}
    simple
    class="w-32 z-50 border border-gray-200 dark:border-gray-100"
  >
    <DropdownItem href={resolve('/(auth)/signup')} class="rounded-md">アカウント作成</DropdownItem>
    <DropdownDivider />
    <DropdownItem href={resolve('/(auth)/login')} class="rounded-md">ログイン</DropdownItem>
  </Dropdown>
{/if}

{#if selectedVoteGrade}
  <form
    bind:this={formElement}
    method="POST"
    action="?/voteAbsoluteGrade"
    style="display:none;"
    {@attach enhance(handleSubmit)}
  >
    <!-- Task id -->
    <InputFieldWrapper
      inputFieldType="hidden"
      inputFieldName="taskId"
      inputValue={taskResult.task_id}
    />

    <InputFieldWrapper
      inputFieldType="hidden"
      inputFieldName="grade"
      inputValue={selectedVoteGrade}
    />

    <button type="submit">Submit</button>
  </form>
{/if}
