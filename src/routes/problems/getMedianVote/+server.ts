import { json, type RequestHandler } from '@sveltejs/kit';
import { getVoteGradeStatisticsForTaskIds } from '#features/votes/services/vote_statistics.js';
import { getVoteGrade } from '#features/votes/services/vote_grade.js';

export const GET: RequestHandler = async ({ url, locals }) => {
  const taskId = url.searchParams.get('taskId');
  if (!taskId) return json({ error: 'taskId required' }, { status: 400 });

  const session = await locals.auth.validate();
  if (!session || !session.user || !session.user.userId) {
    return json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    // Only return the current vote grade to users who have already voted for this task.
    const voteRecord = await getVoteGrade(session.user.userId, taskId);
    if (!voteRecord.voted) return json({ grade: null });

    const grades = await getVoteGradeStatisticsForTaskIds([taskId]);
    return json({ grade: grades.get(taskId)?.grade ?? null });
  } catch (err) {
    console.error('getMedianVote failed', err);
    return json({ error: 'internal error' }, { status: 500 });
  }
};
