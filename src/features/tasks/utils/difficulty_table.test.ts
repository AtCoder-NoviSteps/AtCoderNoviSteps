import { describe, expect, test } from 'vitest';

import { TaskGrade, type TaskResult } from '#lib/types/task.js';

import { countAcceptedTasks } from '#lib/utils/task.js';

import type { ContestTableProviderGroups } from './contest-table/contest_table_provider_groups';
import {
  buildDifficultyGroups,
  paginateDifficultyTasks,
  toggleDifficultyContestGroup,
} from './difficulty_table';

const baseTask: TaskResult = {
  contest_id: 'abc185',
  task_table_index: 'A',
  task_id: 'abc185_a',
  title: 'ABC Preparation',
  grade: TaskGrade.Q8,
  user_id: undefined,
  status_name: 'ns',
  status_id: '4',
  submission_status_image_path: 'ns.png',
  submission_status_label_name: '未挑戦',
  is_ac: false,
  updated_at: new Date(0),
};

describe('buildDifficultyGroups', () => {
  test('applies the contest table round boundaries', () => {
    const abc318 = { ...baseTask, contest_id: 'abc318', task_id: 'abc318_a' };
    const abc319 = { ...baseTask, contest_id: 'abc319', task_id: 'abc319_a' };
    const filters = {
      contestGroups: new Set(['abc319Onwards'] as const),
      query: '',
      hideAccepted: false,
    };

    expect(buildDifficultyGroups([abc318, abc319], filters)[0]?.visibleTasks).toEqual([abc319]);
  });

  test('includes all providers in a combined contest group', () => {
    const edpc = { ...baseTask, contest_id: 'dp', task_id: 'dp_a', title: 'Frog 1' };
    const tdpc = { ...baseTask, contest_id: 'tdpc', task_id: 'tdpc_contest', title: 'Contest' };
    const filters = {
      contestGroups: new Set(['dps'] as const),
      query: '',
      hideAccepted: false,
    };

    expect(buildDifficultyGroups([baseTask, edpc, tdpc], filters)[0]?.visibleTasks).toEqual([
      edpc,
      tdpc,
    ]);
  });

  test('counts overlapping provider results only once', () => {
    const qualifier = { ...baseTask, contest_id: 'abc410', task_id: 'abc410_a' };
    const filters = {
      contestGroups: new Set(['abc319Onwards', 'codeQueen'] as const),
      query: '',
      hideAccepted: false,
    };

    expect(buildDifficultyGroups([qualifier], filters)).toEqual([
      {
        grade: TaskGrade.Q8,
        matchingTasks: [qualifier],
        visibleTasks: [qualifier],
      },
    ]);
  });

  test('counts a shared problem once in progress while retaining its contest rows', () => {
    const abcRow = {
      ...baseTask,
      contest_id: 'abc101',
      task_table_index: 'C',
      task_id: 'arc099_a',
      title: 'Minimization',
      status_name: 'ac',
      is_ac: true,
    };
    const arcRow = { ...abcRow, contest_id: 'arc099' };
    const unsolved = { ...baseTask, contest_id: 'abc101', task_id: 'abc101_a' };
    const [group] = buildDifficultyGroups([arcRow, unsolved, abcRow], {
      contestGroups: new Set(['fromAbc042ToAbc125', 'fromArc058ToArc103']),
      query: '',
      hideAccepted: false,
    });

    expect(group.visibleTasks).toHaveLength(3);
    expect(group.visibleTasks).toContain(abcRow);
    expect(group.visibleTasks).toContain(arcRow);
    expect(group.matchingTasks).toHaveLength(2);
    expect(countAcceptedTasks(group.matchingTasks)).toBe(1);
  });

  test('combines contest and text filters', () => {
    const frog = { ...baseTask, contest_id: 'dp', task_id: 'dp_a', title: 'Frog 1' };
    const arc = { ...baseTask, contest_id: 'arc185', task_id: 'arc185_a' };
    const tasks = [arc, frog, baseTask];
    const filters = {
      contestGroups: new Set(['fromAbc126ToAbc211', 'dps'] as const),
      hideAccepted: false,
    };

    expect(buildDifficultyGroups(tasks, { ...filters, query: '' })[0]?.visibleTasks).toEqual([
      baseTask,
      frog,
    ]);
    expect(buildDifficultyGroups(tasks, { ...filters, query: ' fRoG ' })[0]?.visibleTasks).toEqual([
      frog,
    ]);
    expect(buildDifficultyGroups(tasks, { ...filters, query: 'abc185' })[0]?.visibleTasks).toEqual([
      baseTask,
    ]);
    expect(buildDifficultyGroups(tasks, { ...filters, query: 'arc185' })).toEqual([]);
  });

  test('hides AC and editorial AC rows without changing progress', () => {
    const accepted = { ...baseTask, status_name: 'ac', is_ac: true };
    const editorial = {
      ...baseTask,
      task_table_index: 'B',
      task_id: 'abc185_b',
      status_name: 'ac_with_editorial',
      is_ac: true,
    };
    const unsolved = { ...baseTask, task_table_index: 'C', task_id: 'abc185_c' };

    expect(
      buildDifficultyGroups([accepted, editorial, unsolved], {
        contestGroups: new Set(['fromAbc126ToAbc211']),
        query: '',
        hideAccepted: true,
      }),
    ).toEqual([
      {
        grade: TaskGrade.Q8,
        matchingTasks: [accepted, editorial, unsolved],
        visibleTasks: [unsolved],
      },
    ]);
  });

  test('groups by official grade and puts pending tasks last', () => {
    const pending = { ...baseTask, task_id: 'abc185_e', grade: TaskGrade.PENDING };
    const hard = { ...baseTask, task_id: 'abc185_f', grade: TaskGrade.D5 };

    expect(
      buildDifficultyGroups([pending, hard, baseTask], {
        contestGroups: new Set(['fromAbc126ToAbc211']),
        query: '',
        hideAccepted: false,
      }).map((group) => group.grade),
    ).toEqual([TaskGrade.Q8, TaskGrade.D5, TaskGrade.PENDING]);
  });
});

describe('toggleDifficultyContestGroup', () => {
  test('adds an unselected contest group', () => {
    const selected = new Set<ContestTableProviderGroups>(['fromAbc126ToAbc211']);

    expect(toggleDifficultyContestGroup(selected, 'dps')).toEqual(
      new Set(['fromAbc126ToAbc211', 'dps']),
    );
    expect(selected).toEqual(new Set(['fromAbc126ToAbc211']));
  });

  test('removes a selected contest group', () => {
    const selected = new Set<ContestTableProviderGroups>(['dps']);

    expect(toggleDifficultyContestGroup(selected, 'dps')).toEqual(new Set());
    expect(selected).toEqual(new Set(['dps']));
  });
});

describe('paginateDifficultyTasks', () => {
  const tasks = Array.from({ length: 51 }, (_, index) => ({
    ...baseTask,
    contest_id: `abc${301 + index}`,
    task_id: `abc${301 + index}_a`,
  }));

  test('shows up to 50 rows per page', () => {
    expect(paginateDifficultyTasks(tasks, 1)).toEqual({
      currentPage: 1,
      totalPages: 2,
      rows: tasks.slice(0, 50),
    });
    expect(paginateDifficultyTasks(tasks, 2)).toEqual({
      currentPage: 2,
      totalPages: 2,
      rows: tasks.slice(50),
    });
  });

  test('clamps the page when the list shrinks', () => {
    expect(paginateDifficultyTasks(tasks.slice(0, 2), 2)).toEqual({
      currentPage: 1,
      totalPages: 1,
      rows: tasks.slice(0, 2),
    });
  });
});
