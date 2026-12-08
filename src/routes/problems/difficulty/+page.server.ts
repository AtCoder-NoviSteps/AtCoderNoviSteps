import { fail } from '@sveltejs/kit';
import { superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';

import { removeVoteGrade, voteAbsoluteGrade } from '#features/votes/actions/vote_actions.js';
import { getVoteGradesByUser } from '#features/votes/services/vote_grade.js';
import { removeVoteGradeSchema, voteAbsoluteGradeSchema } from '#features/votes/zod/schema.js';
import { updateTaskResult } from '#lib/actions/update_task_result.js';
import { BAD_REQUEST } from '#lib/constants/http-response-status-codes.js';
import { getTaskResults, getTasksWithTagIds } from '#lib/services/task_results.js';
import type { TaskGrade } from '#lib/types/task.js';

import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store' });

  const session = await locals.auth.validate();
  const userId = session?.user.userId;
  const tagIds = url.searchParams.get('tagIds');

  const [taskResults, myGrades] = await Promise.all([
    tagIds ? getTasksWithTagIds(tagIds, userId) : getTaskResults(userId),
    userId
      ? getVoteGradesByUser(userId).catch((error) => {
          console.error('Failed to load personal vote grades:', error);
          return new Map<string, TaskGrade>();
        })
      : new Map<string, TaskGrade>(),
  ]);

  return {
    taskResults,
    myGrades,
    isLoggedIn: Boolean(userId),
    isAtCoderVerified: locals.user?.is_validated === true,
  };
};

export const actions = {
  update: async ({ request, locals }) => {
    return await updateTaskResult({ request, locals }, 'difficulty -> actions -> update');
  },
  voteAbsoluteGrade: async ({ request, locals }) => {
    const form = await superValidate(request, zod4(voteAbsoluteGradeSchema));
    if (!form.valid) {
      return fail(BAD_REQUEST, { form });
    }
    return await voteAbsoluteGrade({ locals, data: form.data });
  },
  removeVoteGrade: async ({ request, locals }) => {
    const form = await superValidate(request, zod4(removeVoteGradeSchema));
    if (!form.valid) {
      return fail(BAD_REQUEST, { form });
    }
    return await removeVoteGrade({ locals, data: form.data });
  },
} satisfies Actions;
