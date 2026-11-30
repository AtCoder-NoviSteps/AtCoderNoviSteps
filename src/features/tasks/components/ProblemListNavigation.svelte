<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';

  interface Props {
    current: 'contest' | 'difficulty' | 'guidelines';
  }

  let { current }: Props = $props();
  const tagIds = $derived(page.url.searchParams.get('tagIds'));
  const tagQuery = $derived(tagIds ? (`?${new URLSearchParams({ tagIds })}` as const) : '');
  const links = [
    { id: 'contest', label: 'コンテスト別（アルファ版）', path: '/problems' },
    { id: 'difficulty', label: 'カテゴリ別', path: '/problems/difficulty' },
    { id: 'guidelines', label: 'グレードの目安', path: '/problems/grade-guidelines' },
  ] as const;
</script>

<nav aria-label="一覧表の表示切替" class="mb-4 border-b border-gray-200 dark:border-gray-700">
  <ul class="flex flex-wrap gap-1">
    {#each links as link (link.id)}
      <li>
        <a
          href={resolve(`${link.path}${tagQuery}`)}
          aria-current={link.id === current ? 'page' : undefined}
          class="block rounded-t-md border-b-2 border-transparent px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 aria-[current=page]:border-primary-600 aria-[current=page]:text-primary-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:aria-[current=page]:text-primary-300"
        >
          {link.label}
        </a>
      </li>
    {/each}
  </ul>
</nav>
