import { describe, expect, test } from 'vitest';

import {
  buildDifficultyContestGroupsUrl,
  parseDifficultyContestGroups,
  resolveDifficultyContestGroupsSync,
} from './difficulty_contest_group_url';

describe('parseDifficultyContestGroups', () => {
  test('uses the ABC groups when the parameter is absent', () => {
    expect(parseDifficultyContestGroups(new URLSearchParams('tagIds=1'))).toEqual(
      new Set([
        'abc319Onwards',
        'fromAbc212ToAbc318',
        'fromAbc126ToAbc211',
        'fromAbc042ToAbc125',
        'fromAbc001ToAbc041',
      ]),
    );
  });

  test('treats an empty parameter as no selection', () => {
    expect(parseDifficultyContestGroups(new URLSearchParams('contestGroups='))).toEqual(new Set());
  });

  test('uses only distinct registered groups', () => {
    const params = new URLSearchParams('contestGroups=dps,unknown,abs,dps,__proto__');

    expect([...parseDifficultyContestGroups(params)]).toEqual(['abs', 'dps']);
  });
});

describe('buildDifficultyContestGroupsUrl', () => {
  test('updates the selection without changing other URL parts', () => {
    const url = new URL(
      'https://example.test/problems/difficulty?tagIds=1&contestGroups=abs#problems',
    );
    const updatedUrl = buildDifficultyContestGroupsUrl(url, new Set(['dps', 'abc319Onwards']));

    expect(updatedUrl.pathname).toBe('/problems/difficulty');
    expect(updatedUrl.searchParams.get('contestGroups')).toBe('abc319Onwards,dps');
    expect(updatedUrl.searchParams.get('tagIds')).toBe('1');
    expect(updatedUrl.hash).toBe('#problems');
    expect(url.searchParams.get('contestGroups')).toBe('abs');
  });

  test('writes an explicit empty parameter when every group is deselected', () => {
    const url = new URL('https://example.test/problems/difficulty');
    const updatedUrl = buildDifficultyContestGroupsUrl(url, new Set());

    expect(updatedUrl.search).toBe('?contestGroups=');
  });
});

describe('resolveDifficultyContestGroupsSync', () => {
  test('saves the explicit URL value even when a saved value exists', () => {
    const params = new URLSearchParams('contestGroups=dps');

    expect(resolveDifficultyContestGroupsSync(params, 'abs')).toEqual({
      action: 'save',
      value: 'dps',
    });
  });

  test('saves the URL value when no selection is stored', () => {
    const params = new URLSearchParams('contestGroups=dps');

    expect(resolveDifficultyContestGroupsSync(params, null)).toEqual({
      action: 'save',
      value: 'dps',
    });
  });

  test('saves an explicitly empty URL value over the saved selection', () => {
    const params = new URLSearchParams('contestGroups=');

    expect(resolveDifficultyContestGroupsSync(params, 'dps')).toEqual({
      action: 'save',
      value: '',
    });
  });

  test('restores the saved selection when the URL omits the parameter', () => {
    const params = new URLSearchParams('tagIds=1');

    expect(resolveDifficultyContestGroupsSync(params, 'dps')).toEqual({
      action: 'restore',
      value: 'dps',
    });
  });

  test('restores an explicitly empty saved selection', () => {
    expect(resolveDifficultyContestGroupsSync(new URLSearchParams(), '')).toEqual({
      action: 'restore',
      value: '',
    });
  });

  test('leaves the default when both values are absent', () => {
    expect(resolveDifficultyContestGroupsSync(new URLSearchParams(), null)).toBeNull();
  });
});
