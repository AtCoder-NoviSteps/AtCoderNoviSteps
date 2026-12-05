import { fail } from '@sveltejs/kit';
import type { TaskGrade } from '@prisma/client';

import {
  removeVoteGrade as removeStoredVoteGrade,
  upsertVoteGradeTables,
} from '#features/votes/services/vote_grade.js';
import {
  FORBIDDEN,
  INTERNAL_SERVER_ERROR,
  UNAUTHORIZED,
} from '#lib/constants/http-response-status-codes.js';

import type { RemoveVoteGradeInput, VoteAbsoluteGradeInput } from '#features/votes/zod/schema.js';

export const voteAbsoluteGrade = async ({
  locals,
  data,
}: {
  locals: App.Locals;
  data: VoteAbsoluteGradeInput;
}) =>
  performVoteAction(locals, (userId) =>
    upsertVoteGradeTables(userId, data.taskId, data.grade as TaskGrade),
  );

export const removeVoteGrade = async ({
  locals,
  data,
}: {
  locals: App.Locals;
  data: RemoveVoteGradeInput;
}) => performVoteAction(locals, (userId) => removeStoredVoteGrade(userId, data.taskId));

async function performVoteAction(
  locals: App.Locals,
  saveVote: (userId: string) => Promise<{ success: true }>,
) {
  const session = await locals.auth.validate();

  if (!session || !session.user || !session.user.userId) {
    return fail(UNAUTHORIZED, {
      message: 'ログインしていないか、もしくは、ログイン情報が不正です。',
    });
  }

  if (!locals.user?.is_validated) {
    return fail(FORBIDDEN, {
      message: 'AtCoderアカウントの認証が必要です。',
    });
  }

  try {
    return await saveVote(session.user.userId);
  } catch (error) {
    console.error('Failed to save vote: ', error);
    return fail(INTERNAL_SERVER_ERROR, { message: '投票を保存できませんでした。' });
  }
}
