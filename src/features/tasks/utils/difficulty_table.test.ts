import { describe, expect, test } from 'vitest';

import { TaskGrade, type TaskResult } from '#lib/types/task.js';

import { buildDifficultyGroups } from './difficulty_table';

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

  test('keeps progress unchanged when AC rows are hidden', () => {
    const accepted = { ...baseTask, status_name: 'ac', is_ac: true };
    const editorial = {
      ...baseTask,
      task_table_index: 'B',
      task_id: 'abc185_b',
      status_name: 'ac_with_editorial',
      is_ac: true,
    };

    expect(
      buildDifficultyGroups([accepted, editorial], {
        contestGroups: 'all',
        query: '',
        hideAccepted: true,
      }),
    ).toEqual([
      { grade: TaskGrade.Q8, matchingTasks: [accepted, editorial], visibleTasks: [editorial] },
    ]);
  });

  test('groups by official grade and puts pending tasks last', () => {
    const pending = { ...baseTask, contest_id: 'unclassified', grade: TaskGrade.PENDING };
    const hard = { ...baseTask, task_id: 'abc185_f', grade: TaskGrade.D5 };

    expect(
      buildDifficultyGroups([pending, hard, baseTask], {
        contestGroups: 'all',
        query: '',
        hideAccepted: false,
      }).map((group) => group.grade),
    ).toEqual([TaskGrade.Q8, TaskGrade.D5, TaskGrade.PENDING]);
  });
});
