import { describe, expect, test } from 'vitest';

import { paginate } from '#lib/utils/pagination.js';

describe('paginate', () => {
  const taskIds = Array.from({ length: 51 }, (_, index) => `abc${301 + index}_a`);

  test('returns the rows of the requested page', () => {
    expect(paginate(taskIds, 1, 50)).toEqual({
      currentPage: 1,
      totalPages: 2,
      rows: taskIds.slice(0, 50),
    });
  });

  test('returns the remaining rows on the last page', () => {
    expect(paginate(taskIds, 2, 50)).toEqual({
      currentPage: 2,
      totalPages: 2,
      rows: ['abc351_a'],
    });
  });

  test('does not add an empty page when the length is a multiple of the page size', () => {
    expect(paginate(taskIds.slice(0, 40), 1, 20).totalPages).toBe(2);
  });

  test('clamps the requested page to the last page when the list shrinks', () => {
    expect(paginate(taskIds, 5, 20)).toEqual({
      currentPage: 3,
      totalPages: 3,
      rows: taskIds.slice(40),
    });
  });

  test('returns a single empty page for an empty list', () => {
    expect(paginate([], 1, 50)).toEqual({ currentPage: 1, totalPages: 1, rows: [] });
  });
});
