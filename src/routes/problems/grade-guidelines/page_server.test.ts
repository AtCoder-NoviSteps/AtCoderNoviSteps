import { expect, test } from 'vitest';

import { load } from './+page.server';

test('permanently redirects to the grade criteria on the about page', () => {
  expect(() => load()).toThrow(
    expect.objectContaining({ status: 308, location: '/about#grade-criteria' }),
  );
});
