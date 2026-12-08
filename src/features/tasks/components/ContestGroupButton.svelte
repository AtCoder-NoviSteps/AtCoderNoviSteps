<script lang="ts">
  import { Button } from 'flowbite-svelte';

  import type { ContestTablesMetaData } from '../types/contest-table/contest_table_provider';

  interface Props {
    metadata: ContestTablesMetaData;
    selected: boolean;
    onclick: () => void;
  }

  let { metadata, selected, onclick }: Props = $props();
</script>

<Button
  {onclick}
  color="alternative"
  size="sm"
  class={[
    'rounded-lg dark:text-white',
    selected && 'active-button-class text-primary-700 dark:text-primary-500!',
  ]}
  aria-label={metadata.ariaLabel}
  aria-pressed={selected}
>
  {metadata.buttonLabel}
</Button>
