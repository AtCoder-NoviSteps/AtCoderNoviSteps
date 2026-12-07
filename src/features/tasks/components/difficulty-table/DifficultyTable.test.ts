import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { expect, test } from 'vitest';

import { TaskGrade, type TaskResult } from '#lib/types/task.js';

import DifficultyTable from './DifficultyTable.svelte';

const gradeCell = createRawSnippet<[TaskResult, TaskGrade | null]>(() => ({
  render: () => '<span>−</span>',
}));

const tableProps = {
  myGrades: new Map<string, TaskGrade>(),
  isLoggedIn: false,
  gradeCell,
  selectedContestGroups: new Set(['fromAbc212ToAbc318'] as const),
  onContestGroupToggle: () => {},
};

test('starts with the contest filters and grade panels collapsed', () => {
  const task: TaskResult = {
    contest_id: 'abc315',
    task_table_index: 'A',
    task_id: 'abc315_a',
    title: 'tcdr',
    grade: TaskGrade.Q10,
    user_id: undefined,
    status_name: 'ns',
    status_id: '4',
    submission_status_image_path: 'ns.png',
    submission_status_label_name: '未挑戦',
    is_ac: false,
    updated_at: new Date(0),
  };
  const anotherGrade = { ...task, task_id: 'abc315_b', task_table_index: 'B', grade: TaskGrade.Q8 };
  const { body } = render(DifficultyTable, {
    props: {
      ...tableProps,
      taskResults: [task, anotherGrade],
    },
  });

  expect(body).toMatch(/<details\b/);
  expect(body).not.toMatch(/<details\b[^>]*\bopen(?:[\s=>])/);
  expect(body.match(/aria-expanded="false"/g)).toHaveLength(2);
  expect(body).not.toContain('<tbody');
});

test('uses readable colors for the empty difficulty table', () => {
  const { body } = render(DifficultyTable, {
    props: { ...tableProps, taskResults: [] },
  });

  const status = body.match(/<p role="status" class="([^"]+)"/);
  expect(status?.[1]?.split(' ')).toEqual(
    expect.arrayContaining(['text-gray-700', 'dark:text-gray-300']),
  );
});

test('renders the contest selection supplied by the page', () => {
  const { body } = render(DifficultyTable, {
    props: { ...tableProps, taskResults: [], selectedContestGroups: new Set(['dps'] as const) },
  });

  expect(body.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(body).toMatch(/<button[^>]*aria-label="xDPC and x 24 contests"[^>]*aria-pressed="true"/);
});
