import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { expect, test } from 'vitest';

import { TaskGrade, type TaskResult } from '#lib/types/task.js';

import DifficultyTable from './DifficultyTable.svelte';

test('uses the table surface for unattempted rows', () => {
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
  const gradeCell = createRawSnippet<[TaskResult, TaskGrade | null]>(() => ({
    render: () => '<span>−</span>',
  }));

  const { body } = render(DifficultyTable, {
    props: { taskResults: [task], myGrades: new Map(), isLoggedIn: false, gradeCell },
  });

  expect(body).toContain('tcdr');
  expect(body).not.toContain('bg-atcoder-ns');
  expect(body).toMatch(/<table[^>]+class="[^"]*dark:bg-gray-900/);
});
