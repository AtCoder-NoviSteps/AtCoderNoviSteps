import { expect, test, vi } from 'vitest';

vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

import { load } from './+page.server';

test('permanently redirects to the difficulty table', () => {
  expect(() => load()).toThrow(
    expect.objectContaining({ status: 308, location: '/problems/difficulty' }),
  );
});
