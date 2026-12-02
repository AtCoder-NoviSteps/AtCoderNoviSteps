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

<nav aria-label="一覧表の表示切替" class="mb-4">
  <ul
    class="-mb-px flex flex-wrap items-start space-x-2 md:flex-nowrap md:gap-2 rtl:space-x-reverse"
  >
    {#each links as link (link.id)}
      <li>
        <a
          href={resolve(`${link.path}${tagQuery}`)}
          aria-current={link.id === current ? 'page' : undefined}
          class={[
            'block border-b-2 bg-transparent p-4 text-center text-lg font-medium',
            link.id === current
              ? 'border-primary-600 text-primary-600 dark:border-primary-500 dark:text-primary-500'
              : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300',
          ]}
        >
          {link.label}
        </a>
      </li>
    {/each}
  </ul>
  <div class="h-px bg-gray-200 dark:bg-gray-700"></div>
</nav>
