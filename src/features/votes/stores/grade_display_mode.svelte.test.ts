// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { GradeDisplayModeStore } from './grade_display_mode.svelte';

const browserState = vi.hoisted(() => ({ value: false }));

vi.mock('$app/env', () => ({
  get browser() {
    return browserState.value;
  },
}));

const storageKey = 'grade_display_mode';

beforeEach(() => {
  browserState.value = true;
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('GradeDisplayModeStore', () => {
  test('restores the saved vote mode after initial rendering', () => {
    localStorage.setItem(storageKey, '"vote"');

    const store = new GradeDisplayModeStore();
    expect(store.mode).toBe('official');

    store.restore();
    expect(store.mode).toBe('vote');
  });

  test('persists changes for a fresh instance', () => {
    const store = new GradeDisplayModeStore();
    store.setMode('vote');

    expect(store.mode).toBe('vote');
    expect(localStorage.getItem(storageKey)).toBe('"vote"');

    const nextVisit = new GradeDisplayModeStore();
    nextVisit.restore();
    expect(nextVisit.mode).toBe('vote');

    nextVisit.setMode('official');
    expect(localStorage.getItem(storageKey)).toBe('"official"');
  });

  test.each([null, '"unknown"', 'null'])(
    'falls back to official mode without a valid saved value (%s)',
    (saved) => {
      if (saved !== null) {
        localStorage.setItem(storageKey, saved);
      }

      const store = new GradeDisplayModeStore();
      store.restore();

      expect(store.mode).toBe('official');
    },
  );

  test('leaves browser storage untouched on the server', () => {
    browserState.value = false;
    localStorage.setItem(storageKey, '"vote"');

    const store = new GradeDisplayModeStore();
    store.restore();
    expect(store.mode).toBe('official');

    store.setMode('official');
    expect(localStorage.getItem(storageKey)).toBe('"vote"');
  });

  test('keeps the current choice when browser storage rejects writes', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new DOMException('Storage is disabled', 'SecurityError');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const store = new GradeDisplayModeStore();
    store.setMode('vote');
    store.restore();

    expect(store.mode).toBe('vote');
  });
});
