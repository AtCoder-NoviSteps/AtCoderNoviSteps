// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { ContestGroupFilterOpenStore } from './contest_group_filter_open.svelte';

const browserState = vi.hoisted(() => ({ value: false }));

vi.mock('$app/env', () => ({
  get browser() {
    return browserState.value;
  },
}));

const storageKey = 'contest_group_filter_open_test';

beforeEach(() => {
  browserState.value = true;
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('ContestGroupFilterOpenStore', () => {
  test('starts open and restores a saved closed state', () => {
    localStorage.setItem(storageKey, 'false');

    const store = new ContestGroupFilterOpenStore(storageKey);
    expect(store.isOpen).toBe(true);

    store.restore();
    expect(store.isOpen).toBe(false);
  });

  test('persists changes for a fresh instance', () => {
    const store = new ContestGroupFilterOpenStore(storageKey);
    store.setOpen(false);

    expect(store.isOpen).toBe(false);
    expect(localStorage.getItem(storageKey)).toBe('false');

    const nextVisit = new ContestGroupFilterOpenStore(storageKey);
    nextVisit.restore();
    expect(nextVisit.isOpen).toBe(false);

    nextVisit.setOpen(true);
    expect(localStorage.getItem(storageKey)).toBe('true');
  });

  test('keeps states with different keys independent', () => {
    new ContestGroupFilterOpenStore(storageKey).setOpen(false);

    const another = new ContestGroupFilterOpenStore(`${storageKey}_another`);
    another.restore();
    expect(another.isOpen).toBe(true);
  });

  test.each([null, '"false"', 'null', '0', 'invalid-json'])(
    'stays open without a valid saved value (%s)',
    (saved) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      if (saved !== null) {
        localStorage.setItem(storageKey, saved);
      }

      const store = new ContestGroupFilterOpenStore(storageKey);
      store.restore();

      expect(store.isOpen).toBe(true);
    },
  );

  test('ignores the saved state on the server', () => {
    browserState.value = false;
    localStorage.setItem(storageKey, 'false');

    const store = new ContestGroupFilterOpenStore(storageKey);
    store.restore();

    expect(store.isOpen).toBe(true);
    expect(localStorage.getItem(storageKey)).toBe('false');
  });

  test('does not save changes on the server', () => {
    browserState.value = false;

    new ContestGroupFilterOpenStore(storageKey).setOpen(false);

    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  test('keeps the current state when browser storage rejects writes', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('storage unavailable');
    });
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const store = new ContestGroupFilterOpenStore(storageKey);
    store.setOpen(false);

    expect(store.isOpen).toBe(false);
    expect(warning).toHaveBeenCalledOnce();
  });
});
