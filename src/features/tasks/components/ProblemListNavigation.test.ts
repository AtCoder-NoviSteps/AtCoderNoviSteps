import { render } from 'svelte/server';
import { expect, test, vi } from 'vitest';

import ProblemListNavigation from './ProblemListNavigation.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://example.test/problems') } }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

test('renders all list links at the original tab title size', () => {
  const { body } = render(ProblemListNavigation, { props: { current: 'difficulty' } });
  const linkStyles = [...body.matchAll(/<a[^>]+class="([^"]+)"/g)].map((match) => match[1]);

  expect(linkStyles).toHaveLength(3);
  for (const style of linkStyles) {
    expect(style?.split(' ')).toEqual(expect.arrayContaining(['text-lg', 'p-4']));
  }
});
