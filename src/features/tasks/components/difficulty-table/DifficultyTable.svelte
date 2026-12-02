<script lang="ts">
  import type { Snippet } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import {
    Accordion,
    AccordionItem,
    Table,
    TableBody,
    TableBodyCell,
    TableBodyRow,
    TableHead,
    TableHeadCell,
  } from 'flowbite-svelte';

  import ExternalLinkWrapper from '#lib/components/ExternalLinkWrapper.svelte';
  import GradeLabel from '#lib/components/GradeLabel.svelte';
  import AcceptedCounter from '#lib/components/SubmissionStatus/AcceptedCounter.svelte';
  import SubmissionStatusImage from '#lib/components/SubmissionStatus/SubmissionStatusImage.svelte';
  import UpdatingModal from '#lib/components/SubmissionStatus/UpdatingModal.svelte';
  import ThermometerProgressBar from '#lib/components/ThermometerProgressBar.svelte';
  import { addContestNameToTaskIndex } from '#lib/contests/index.js';
  import { getBackgroundColorFrom } from '#lib/services/submission_status.js';
  import { TaskGrade, type TaskResult, type TaskResults } from '#lib/types/task.js';
  import { createContestTaskPairKey } from '#lib/utils/contest_task_pair.js';
  import {
    countAcceptedTasks,
    getTaskGradeLabel,
    getTaskUrl,
    removeTaskIndexFromTitle,
  } from '#lib/utils/task.js';

  import {
    contestTableProviderGroups,
    type ContestTableProviderGroups,
  } from '../../utils/contest-table/contest_table_provider_groups';
  import { buildDifficultyGroups } from '../../utils/difficulty_table';

  interface Props {
    taskResults: TaskResults;
    myGrades: Map<string, TaskGrade>;
    isLoggedIn: boolean;
    gradeCell: Snippet<[TaskResult, TaskGrade | null]>;
  }

  const contestGroups = Object.keys(contestTableProviderGroups) as ContestTableProviderGroups[];
  const searchLabel = '問題名・問題ID・出典で検索';
  const chipClass =
    'rounded-full border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-100 aria-pressed:border-primary-600 aria-pressed:bg-primary-600 aria-pressed:text-white dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700';

  let { taskResults, myGrades, isLoggedIn, gradeCell }: Props = $props();

  const selectedContestGroups = new SvelteSet<ContestTableProviderGroups>([
    'abc319Onwards',
    'fromAbc212ToAbc318',
    'fromAbc126ToAbc211',
    'fromAbc042ToAbc125',
    'fromAbc001ToAbc041',
  ]);
  const openGrades = new SvelteMap<TaskGrade, boolean>();
  let allContests = $state(false);
  let query = $state('');
  let hideAccepted = $state(false);
  let updatingModal = $state<UpdatingModal>();

  const groups = $derived(
    buildDifficultyGroups(taskResults, {
      contestGroups: allContests ? 'all' : selectedContestGroups,
      query,
      hideAccepted,
    }),
  );

  function toggleAllContests() {
    allContests = !allContests;
    selectedContestGroups.clear();
  }

  function toggleContestGroup(group: ContestTableProviderGroups) {
    allContests = false;
    if (selectedContestGroups.has(group)) {
      selectedContestGroups.delete(group);
    } else {
      selectedContestGroups.add(group);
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
      {#each contestGroups as group (group)}
        <button
          type="button"
          class={chipClass}
          aria-pressed={selectedContestGroups.has(group)}
          onclick={() => toggleContestGroup(group)}
        >
          {contestTableProviderGroups[group].getMetadata().buttonLabel}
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

{#each groups as group (group.grade)}
  {@const label = group.grade === TaskGrade.PENDING ? '未確定' : getTaskGradeLabel(group.grade)}
  <Accordion flush multiple role="group" aria-label={'難易度 ' + label}>
    <AccordionItem
      bind:open={
        () => openGrades.get(group.grade) ?? group.grade === groups[0]?.grade,
        (isOpen) => openGrades.set(group.grade, isOpen)
      }
    >
      {#snippet header()}
        <span class="grid w-full grid-cols-[1fr_6fr_0fr] items-center sm:grid-cols-[1fr_6fr_1fr]">
          <div class="flex justify-center">
            {#if group.grade === TaskGrade.PENDING}
              <span class="shrink-0 text-sm font-medium">{label}</span>
            {:else}
              <GradeLabel
                taskGrade={group.grade}
                defaultPadding={0.25}
                defaultWidth={12}
                reducedWidth={9}
                defaultTextSize="xl"
              />
            {/if}
          </div>

          <div class="flex justify-center">
            <ThermometerProgressBar
              taskResults={group.matchingTasks}
              width="w-5/6 md:w-11/12 lg:w-full"
            />
          </div>

          <div class="hidden justify-center sm:flex">
            <AcceptedCounter
              acceptedCount={countAcceptedTasks(group.matchingTasks)}
              allTaskCount={group.matchingTasks.length}
            />
          </div>
        </span>
      {/snippet}

      <div class="overflow-auto rounded-md border border-gray-200 dark:border-gray-100">
        {#if group.visibleTasks.length === 0}
          <p class="p-3 text-sm">条件に一致する問題がありません。</p>
        {:else}
          <Table shadow class="text-md w-full min-w-[26rem] table-fixed sm:min-w-[40rem]">
            <TableHead class="bg-gray-100 text-sm">
              <TableHeadCell scope="col" class="w-20 min-w-[5rem] sm:w-24">回答</TableHeadCell>
              <TableHeadCell
                scope="col"
                class="w-24 px-1 text-center whitespace-nowrap normal-case sm:w-28"
              >
                Myグレード
              </TableHeadCell>
              <TableHeadCell scope="col" class="w-24 px-1 text-center whitespace-nowrap sm:w-28">
                運営グレード
              </TableHeadCell>
              <TableHeadCell scope="col" class="truncate overflow-ellipsis pl-0 text-left sm:pl-6">
                問題名
              </TableHeadCell>
              <TableHeadCell scope="col" class="hidden w-1/3 truncate pl-0 text-left sm:table-cell">
                出典
              </TableHeadCell>
            </TableHead>

            <TableBody class="divide-y divide-gray-200 dark:divide-gray-700">
              {#each group.visibleTasks as task (createContestTaskPairKey(task.contest_id, task.task_id))}
                <TableBodyRow
                  class={task.status_name === 'ns'
                    ? undefined
                    : getBackgroundColorFrom(task.status_name)}
                >
                  <TableBodyCell
                    class="w-20 justify-center px-1 pt-1 pb-0.5 sm:px-3 sm:pt-3 sm:pb-1"
                  >
                    <div class="flex h-full w-full items-center justify-center">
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
                        <SubmissionStatusImage taskResult={task} {isLoggedIn} />
                      {/if}
                    </div>
                  </TableBodyCell>
                  <TableBodyCell class="px-1 py-2 sm:px-3">
                    <div class="flex justify-center">
                      {@render gradeCell(task, myGrades.get(task.task_id) ?? null)}
                    </div>
                  </TableBodyCell>
                  <TableBodyCell class="px-1 py-2 sm:px-3">
                    <div class="flex justify-center">
                      <GradeLabel taskGrade={task.grade} defaultPadding={0.25} />
                    </div>
                  </TableBodyCell>
                  <TableBodyCell class="truncate pl-0 text-left sm:pl-6">
                    <ExternalLinkWrapper
                      url={getTaskUrl(task.contest_id, task.task_id)}
                      description={removeTaskIndexFromTitle(task.title, task.task_table_index)}
                      textSize="xs:text-lg"
                      textColorInDarkMode="dark:text-gray-300"
                    />
                  </TableBodyCell>
                  <TableBodyCell
                    class="hidden w-1/3 truncate pl-0 text-left text-gray-700 xs:text-lg dark:text-gray-300 sm:table-cell"
                  >
                    {addContestNameToTaskIndex(
                      task.contest_id,
                      task.task_table_index,
                      task.task_id,
                    )}
                  </TableBodyCell>
                </TableBodyRow>
              {/each}
            </TableBody>
          </Table>
        {/if}
      </div>
    </AccordionItem>
  </Accordion>
{:else}
  <p role="status" class="py-3 text-sm">条件に一致する問題がありません。</p>
{/each}

<UpdatingModal bind:this={updatingModal} {isLoggedIn} />
