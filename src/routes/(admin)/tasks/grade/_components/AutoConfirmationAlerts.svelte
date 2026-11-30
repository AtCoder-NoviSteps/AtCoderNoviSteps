<script lang="ts">
  import { enhance } from '$app/forms';
  import { resolve } from '$app/paths';
  import { Alert, Button } from 'flowbite-svelte';

  import GradeLabel from '#lib/components/GradeLabel.svelte';
  import type { GradeAutoConfirmations } from '#features/votes/types/grade_auto_confirmation.js';

  interface Props {
    confirmations: GradeAutoConfirmations;
  }

  let { confirmations }: Props = $props();

  const confirmedAtFormatter = new Intl.DateTimeFormat('ja-JP', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Tokyo',
  });
</script>

{#if confirmations.length > 0}
  <Alert color="yellow" class="mb-6">
    <div class="w-full">
      <h2 class="font-semibold">運営グレードの自動確定（{confirmations.length}件）</h2>
      <ul class="mt-2 divide-y divide-yellow-200 dark:divide-yellow-800">
        {#each confirmations as confirmation (confirmation.id)}
          <li class="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
            <a href={resolve('/problems/[slug]', { slug: confirmation.taskId })} class="underline">
              {confirmation.taskId}
            </a>
            <span>{confirmation.task.title}</span>
            <GradeLabel taskGrade={confirmation.grade} defaultPadding={0.25} />
            <time datetime={confirmation.confirmedAt.toISOString()}>
              {confirmedAtFormatter.format(confirmation.confirmedAt)}
            </time>
            <form method="POST" action="?/acknowledgeAutoConfirmation" use:enhance>
              <input type="hidden" name="id" value={confirmation.id} />
              <Button type="submit" size="xs" color="alternative">確認</Button>
            </form>
          </li>
        {/each}
      </ul>
    </div>
  </Alert>
{/if}
