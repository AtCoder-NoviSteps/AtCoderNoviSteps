<script lang="ts">
  import type { Snippet } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';

  import ExternalLinkWrapper from '#lib/components/ExternalLinkWrapper.svelte';
  import GradeLabel from '#lib/components/GradeLabel.svelte';
  import AcceptedCounter from '#lib/components/SubmissionStatus/AcceptedCounter.svelte';
  import SubmissionStatusImage from '#lib/components/SubmissionStatus/SubmissionStatusImage.svelte';
  import UpdatingModal from '#lib/components/SubmissionStatus/UpdatingModal.svelte';
  import ThermometerProgressBar from '#lib/components/ThermometerProgressBar.svelte';
  import { addContestNameToTaskIndex, contestTypePriorities } from '#lib/contests/index.js';
  import { ContestType } from '#lib/contests/types/contest.js';
  import { getBackgroundColorFrom } from '#lib/services/submission_status.js';
  import { TaskGrade, type TaskResult, type TaskResults } from '#lib/types/task.js';
  import { createContestTaskPairKey } from '#lib/utils/contest_task_pair.js';
  import { countAcceptedTasks, getTaskUrl, removeTaskIndexFromTitle } from '#lib/utils/task.js';

  import { buildDifficultyGroups } from '../../utils/difficulty_table';

  interface Props {
    taskResults: TaskResults;
    myGrades: Map<string, TaskGrade>;
    isLoggedIn: boolean;
    gradeCell: Snippet<[TaskResult, TaskGrade | null]>;
  }

  const CONTEST_LABELS: Partial<Record<ContestType, string>> = {
    ABC_LIKE: 'ABC-like',
    ARC_LIKE: 'ARC-like',
    AGC_LIKE: 'AGC-like',
    ACL_PRACTICE: 'ACL Practice',
    AWC: 'AWC 0001 〜',
    TYPICAL90: '競プロ典型 90 問',
    TESSOKU_BOOK: '競技プログラミングの鉄則',
    MATH_AND_ALGORITHM: 'アルゴリズムと数学',
    OTHERS: 'AtCoder その他',
  };
  const contestTypes = [...contestTypePriorities.keys()];
  const searchLabel = '問題名・問題ID・出典で検索';
  const chipClass =
    'rounded-full border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-100 aria-pressed:border-primary-600 aria-pressed:bg-primary-600 aria-pressed:text-white dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700';

  let { taskResults, myGrades, isLoggedIn, gradeCell }: Props = $props();

  const selectedContestTypes = new SvelteSet<ContestType>([ContestType.ABC]);
  const openGrades = new SvelteMap<TaskGrade, boolean>();
  let allContests = $state(false);
  let query = $state('');
  let hideAccepted = $state(false);
  let updatingModal = $state<UpdatingModal>();

  const groups = $derived(
    buildDifficultyGroups(taskResults, {
      contestTypes: allContests ? 'all' : selectedContestTypes,
      query,
      hideAccepted,
    }),
  );

  function toggleAllContests() {
    allContests = !allContests;
    selectedContestTypes.clear();
  }

  function toggleContestType(type: ContestType) {
    allContests = false;
    if (selectedContestTypes.has(type)) {
      selectedContestTypes.delete(type);
    } else {
      selectedContestTypes.add(type);
    }
  }
</script>

<div class="mb-6 space-y-4">
  <fieldset>
    <legend class="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
      コンテスト種別（複数選択可）
    </legend>
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class={chipClass}
        aria-pressed={allContests}
        onclick={toggleAllContests}
      >
        ALL
      </button>
      {#each contestTypes as type (type)}
        <button
          type="button"
          class={chipClass}
          aria-pressed={selectedContestTypes.has(type)}
          onclick={() => toggleContestType(type)}
        >
          {CONTEST_LABELS[type] ?? type.replaceAll('_', ' ')}
        </button>
      {/each}
    </div>
  </fieldset>

  <div class="flex flex-wrap items-center gap-4">
    <input
      type="search"
      aria-label={searchLabel}
      placeholder={searchLabel}
      bind:value={query}
      class="w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
    />
    <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
      <input
        type="checkbox"
        bind:checked={hideAccepted}
        class="rounded border-gray-300 text-primary-600"
      />
      AC の問題を非表示
    </label>
  </div>
</div>

<div class="space-y-3">
  {#each groups as group (group.grade)}
    {@const isOpen = openGrades.get(group.grade) ?? group.grade === groups[0]?.grade}
    <details
      open={isOpen}
      ontoggle={({ currentTarget }) => {
        if (currentTarget.open !== isOpen) {
          openGrades.set(group.grade, currentTarget.open);
        }
      }}
      class="group rounded-lg border border-gray-200 dark:border-gray-700"
    >
      <summary
        class="flex list-none cursor-pointer items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        {#if group.grade === TaskGrade.PENDING}
          <span class="shrink-0 text-sm font-medium">未確定</span>
        {:else}
          <GradeLabel
            taskGrade={group.grade}
            defaultPadding={0.25}
            defaultWidth={12}
            reducedWidth={9}
          />
        {/if}
        <div class="min-w-16 flex-1">
          <ThermometerProgressBar taskResults={group.matchingTasks} width="w-full" />
        </div>
        <AcceptedCounter
          acceptedCount={countAcceptedTasks(group.matchingTasks)}
          allTaskCount={group.matchingTasks.length}
        />
        <ChevronDown class="h-4 w-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
      </summary>

      {#if isOpen}
        {#if group.visibleTasks.length === 0}
          <p class="border-t border-gray-200 p-3 text-sm dark:border-gray-700">
            条件に一致する問題がありません。
          </p>
        {:else}
          <div class="overflow-x-auto">
            <table class="w-full min-w-xl bg-white text-sm dark:bg-gray-900">
              <thead class="bg-gray-100 dark:bg-gray-800">
                <tr>
                  <th scope="col" class="px-3 py-2">回答</th>
                  <th scope="col" class="px-3 py-2">Myグレード</th>
                  <th scope="col" class="px-3 py-2">運営グレード</th>
                  <th scope="col" class="px-3 py-2 text-left">問題名</th>
                  <th scope="col" class="px-3 py-2 text-left">出典</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 dark:divide-gray-700">
                {#each group.visibleTasks as task (createContestTaskPairKey(task.contest_id, task.task_id))}
                  <tr
                    class={task.status_name === 'ns'
                      ? undefined
                      : getBackgroundColorFrom(task.status_name)}
                  >
                    <td class="px-3 py-2 text-center">
                      {#if isLoggedIn}
                        <button
                          type="button"
                          aria-label={task.title + 'の回答状況を変更'}
                          class="inline-flex items-center"
                          onclick={() => updatingModal?.openModal(task)}
                        >
                          <SubmissionStatusImage taskResult={task} {isLoggedIn} />
                        </button>
                      {:else}
                        <div class="flex justify-center">
                          <SubmissionStatusImage taskResult={task} {isLoggedIn} />
                        </div>
                      {/if}
                    </td>
                    <td class="px-3 py-2 text-center">
                      <div class="flex justify-center">
                        {@render gradeCell(task, myGrades.get(task.task_id) ?? null)}
                      </div>
                    </td>
                    <td class="px-3 py-2 text-center">
                      <div class="flex justify-center">
                        <GradeLabel taskGrade={task.grade} defaultPadding={0.25} />
                      </div>
                    </td>
                    <td class="px-3 py-2">
                      <ExternalLinkWrapper
                        url={getTaskUrl(task.contest_id, task.task_id)}
                        description={removeTaskIndexFromTitle(task.title, task.task_table_index)}
                        textColorInDarkMode="dark:text-gray-300"
                      />
                    </td>
                    <td class="px-3 py-2">
                      {addContestNameToTaskIndex(
                        task.contest_id,
                        task.task_table_index,
                        task.task_id,
                      )}
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      {/if}
    </details>
  {:else}
    <p role="status" class="py-3 text-sm">条件に一致する問題がありません。</p>
  {/each}
</div>

<UpdatingModal bind:this={updatingModal} {isLoggedIn} />
