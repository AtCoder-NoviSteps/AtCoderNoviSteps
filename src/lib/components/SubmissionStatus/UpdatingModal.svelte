<script lang="ts">
  import { enhance, type SubmitFunction } from '$app/forms';

  import { Button, Modal, Select } from 'flowbite-svelte';

  import type { TaskResult } from '#lib/types/task.js';

  import { submission_statuses } from '#lib/services/submission_status.js';
  import { errorMessageStore } from '#lib/stores/error_message.js';

  import { getContestNameLabel } from '#lib/contests/index.js';
  import InputFieldWrapper from '#lib/components/InputFieldWrapper.svelte';

  interface Props {
    isLoggedIn: boolean;
  }

  let { isLoggedIn }: Props = $props();

  let isOpenModal = $state(false);
  let selectedTaskResult = $state<TaskResult | null>(null);
  let selectedSubmissionStatus: string = $state('');
  let isSubmitting = $state(false);

  export function openModal(taskResult: TaskResult): void {
    isOpenModal = true;
    selectedTaskResult = taskResult;
    selectedSubmissionStatus = taskResult.status_name;
  }

  // FIXME: When customizing submission status, implement DB fetching for status options.
  const submissionStatusOptions = submission_statuses.map((status) => {
    const option = {
      value: status.status_name,
      name: status.label_name,
    };
    return option;
  });

  const FAILED_TO_UPDATE_SUBMISSION_STATUS =
    '回答状況の更新に失敗しました。もう一度試してください。';

  const handleSubmit: SubmitFunction = ({ cancel }) => {
    if (isSubmitting) {
      cancel();
      return;
    }

    isSubmitting = true;
    return async ({ result, update }) => {
      try {
        if (result.type !== 'success') {
          errorMessageStore.setAndClearAfterTimeout(FAILED_TO_UPDATE_SUBMISSION_STATUS, 10000);
          return;
        }

        await update({ navigate: false });
        errorMessageStore.setAndClearAfterTimeout(null);
        isOpenModal = false;
      } catch (error) {
        console.error('Failed to update submission status:', error);
        errorMessageStore.setAndClearAfterTimeout(FAILED_TO_UPDATE_SUBMISSION_STATUS, 10000);
      } finally {
        isSubmitting = false;
      }
    };
  };
</script>

{#if isLoggedIn && selectedTaskResult}
  <Modal
    bind:open={isOpenModal}
    size="sm"
    title="{getContestNameLabel(selectedTaskResult.contest_id)} - {selectedTaskResult.title}"
    outsideclose={true}
  >
    <form method="POST" action="?/update" {@attach enhance(handleSubmit)}>
      <!-- 問題名-->
      <InputFieldWrapper
        inputFieldType="hidden"
        inputFieldName="taskId"
        bind:inputValue={selectedTaskResult.task_id}
      />

      <!-- 指定した問題の回答状況の候補 -->
      <Select
        placeholder=""
        name="submissionStatus"
        items={submissionStatusOptions}
        class="mb-4"
        bind:value={selectedSubmissionStatus}
      />

      <Button type="submit" class="w-full" disabled={isSubmitting}>回答を更新</Button>
    </form>
  </Modal>
{/if}
