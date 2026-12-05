import { fail } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { z } from 'zod';

import type { Actions, PageServerLoad } from './$types';

import { type TaskGrade, TaskGrade as TaskGradeEnum } from '#lib/types/task.js';

import { updateTask } from '#lib/services/tasks.js';
import { getAllTasksWithVoteInfo } from '#features/votes/services/vote_statistics.js';
import {
  acknowledgeGradeAutoConfirmation,
  getUnacknowledgedGradeAutoConfirmations,
} from '#features/votes/services/grade_auto_confirmations.js';
import { validateAdminAccess } from '#features/auth/services/admin_access.js';
import { BAD_REQUEST } from '#lib/constants/http-response-status-codes.js';

const acknowledgementSchema = z.object({ id: z.string().trim().min(1) });

export const load: PageServerLoad = async ({ locals, url }) => {
  await validateAdminAccess(locals, url);

  const confirmations = await getUnacknowledgedGradeAutoConfirmations();
  // Read the table after the alerts so every displayed confirmation has already been committed.
  const tasks = await getAllTasksWithVoteInfo({ fresh: true });

  return { tasks, confirmations };
};

export const actions: Actions = {
  acknowledgeAutoConfirmation: async ({ request, locals }) => {
    await validateAdminAccess(locals);

    const form = await superValidate(request, zod4(acknowledgementSchema));
    if (!form.valid) {
      return fail(BAD_REQUEST, { form });
    }

    await acknowledgeGradeAutoConfirmation(form.data.id);
    return { success: true };
  },
  setTaskGrade: async ({ request, locals }) => {
    await validateAdminAccess(locals);

    const data = await request.formData();
    const taskId = data.get('taskId');
    const grade = data.get('grade');

    if (
      typeof taskId !== 'string' ||
      !taskId ||
      typeof grade !== 'string' ||
      !(Object.values(TaskGradeEnum) as string[]).includes(grade)
    ) {
      return { success: false };
    }

    const result = await updateTask(taskId, grade as TaskGrade);

    if (result === null) {
      return { success: false, message: `Not found task: ${taskId}` };
    }

    return { success: true };
  },
};
