import { describe, expect, test } from 'vitest';

import { ContestType } from '#lib/contests/types/contest.js';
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
  test('combines contest and text filters', () => {
    const frog = { ...baseTask, contest_id: 'dp', task_id: 'dp_a', title: 'Frog 1' };
    const arc = { ...baseTask, contest_id: 'arc185', task_id: 'arc185_a' };
    const tasks = [arc, frog, baseTask];
    const filters = {
      contestTypes: new Set([ContestType.ABC, ContestType.EDPC]),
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
        contestTypes: 'all',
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
        contestTypes: 'all',
        query: '',
        hideAccepted: false,
      }).map((group) => group.grade),
    ).toEqual([TaskGrade.Q8, TaskGrade.D5, TaskGrade.PENDING]);
  });
});
