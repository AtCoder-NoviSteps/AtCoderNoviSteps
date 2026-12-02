<script lang="ts">
  import { onMount } from 'svelte';
  import { gradeDisplayModeStore } from '#features/votes/stores/grade_display_mode.svelte.js';
  import { gradeDisplayModeLabels } from '#features/votes/utils/grade_options.js';

  const options = ['official', 'vote'] as const;
  const groupName = $props.id();
  const mode = $derived(gradeDisplayModeStore.mode);

  onMount(() => gradeDisplayModeStore.restore());
</script>

<fieldset class="inline-flex">
  <legend class="sr-only">グレード表示</legend>
  <div
    class="inline-flex gap-1 rounded-lg border border-gray-200 bg-gray-100 p-1 text-sm dark:border-gray-600 dark:bg-gray-800"
  >
    {#each options as option (option)}
      <label class="cursor-pointer">
        <input
          type="radio"
          class="peer sr-only"
          name={groupName}
          value={option}
          checked={mode === option}
          onchange={() => gradeDisplayModeStore.setMode(option)}
        />
        <span
          class="block rounded-md px-2 py-1 text-gray-700 peer-checked:bg-white peer-checked:font-semibold peer-checked:text-primary-800 peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-primary-600 dark:text-gray-200 dark:peer-checked:bg-gray-600 dark:peer-checked:text-white"
        >
          {gradeDisplayModeLabels[option]}
        </span>
      </label>
    {/each}
  </div>
</fieldset>
