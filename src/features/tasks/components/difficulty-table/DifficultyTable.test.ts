import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { expect, test } from 'vitest';

import { TaskGrade, type TaskResult } from '#lib/types/task.js';

import DifficultyTable from './DifficultyTable.svelte';

const gradeCell = createRawSnippet<[TaskResult, TaskGrade | null]>(() => ({
  render: () => '<span>−</span>',
}));

test('uses the original styling for the four difficulty table columns', () => {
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
  const { body } = render(DifficultyTable, {
    props: { taskResults: [task], myGrades: new Map(), isLoggedIn: false, gradeCell },
  });

  expect(body).toContain('tcdr');
  expect(body).toContain('aria-label="難易度 10Q"');
  expect(body).not.toContain('運営グレード');
  expect(body.match(/<td\b/g)).toHaveLength(4);
  const header = body.match(/<thead[^>]+class="([^"]+)"/)?.[1]?.split(' ');
  const row = body.match(/<tbody[^>]*>[\s\S]*?<tr[^>]+class="([^"]+)"/)?.[1]?.split(' ');

  expect(header).toEqual(
    expect.arrayContaining(['bg-gray-100', 'dark:bg-gray-700', 'dark:text-gray-400']),
  );
  expect(row).toEqual(expect.arrayContaining(['bg-white', 'dark:bg-gray-800', 'border-b']));
  expect(body).toContain('rounded-md border border-gray-200 dark:border-gray-100');
  expect(body).toMatch(/<td[^>]+class="[^"]*sm:pt-3/);
});

test('uses readable colors for the empty difficulty table', () => {
  const { body } = render(DifficultyTable, {
    props: { taskResults: [], myGrades: new Map(), isLoggedIn: false, gradeCell },
  });

  const status = body.match(/<p role="status" class="([^"]+)"/);
  expect(status?.[1]?.split(' ')).toEqual(
    expect.arrayContaining(['text-gray-700', 'dark:text-gray-300']),
  );
});
