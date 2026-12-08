import { render } from 'svelte/server';
import { expect, test, vi } from 'vitest';

import Header from './Header.svelte';

const { page } = vi.hoisted(() => ({
  page: { url: new URL('https://example.test'), route: { id: '/' }, data: {} },
}));
vi.mock('$app/state', () => ({ page }));

test.each([
  ['/problems', 'page'],
  ['/problems/difficulty', 'location'],
  ['/problems/grade-guidelines', 'location'],
])('keeps the problem list navigation active on %s', (path, current) => {
  page.url.pathname = path;
  page.route.id = path;
  const { body } = render(Header);

  const problemListLink = body.match(/<a href="\/problems"[^>]*>/);
  expect(problemListLink?.[0]).toContain(`aria-current="${current}"`);
});

test('does not mark the problem list navigation active on a task detail page', () => {
  page.url.pathname = '/problems/abc315_a';
  page.route.id = '/problems/[slug]';
  const { body } = render(Header);

  const problemListLink = body.match(/<a href="\/problems"[^>]*>/);
  expect(problemListLink?.[0]).toBeDefined();
  expect(problemListLink?.[0]).not.toContain('aria-current');
});
