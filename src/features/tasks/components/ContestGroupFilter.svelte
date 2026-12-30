<script lang="ts">
  import { onMount } from 'svelte';

  import type { ContestGroupFilterOpenStore } from '../stores/contest_group_filter_open.svelte';
  import {
    contestTableProviderGroups,
    type ContestTableProviderGroups,
  } from '../utils/contest-table/contest_table_provider_groups';
  import ContestGroupButton from './ContestGroupButton.svelte';

  interface Props {
    label: string;
    openStore: ContestGroupFilterOpenStore;
    isSelected: (group: ContestTableProviderGroups) => boolean;
    onselect: (group: ContestTableProviderGroups) => void;
  }

  const contestGroups = Object.keys(contestTableProviderGroups) as ContestTableProviderGroups[];

  let { label, openStore, isSelected, onselect }: Props = $props();

  onMount(() => openStore.restore());
</script>

<details
  bind:open={() => openStore.isOpen, (isOpen) => openStore.setOpen(isOpen)}
  class="rounded-lg border border-gray-200 dark:border-gray-700"
>
  <summary class="cursor-pointer px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">
    {label}
  </summary>
  <fieldset class="px-3 pb-3">
    <legend class="sr-only">{label}</legend>
    <div class="flex flex-wrap gap-1">
      {#each contestGroups as group (group)}
        <ContestGroupButton
          metadata={contestTableProviderGroups[group].getMetadata()}
          selected={isSelected(group)}
          onclick={() => onselect(group)}
        />
      {/each}
    </div>
  </fieldset>
</details>
