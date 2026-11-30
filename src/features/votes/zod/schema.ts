import { z } from 'zod';
import { TaskGrade } from '@prisma/client';

export const removeVoteGradeSchema = z.object({
  taskId: z.string().trim().min(1),
});

export const voteAbsoluteGradeSchema = removeVoteGradeSchema.extend({
  grade: z.enum(TaskGrade).exclude([TaskGrade.PENDING]),
});

export type RemoveVoteGradeInput = z.infer<typeof removeVoteGradeSchema>;
export type VoteAbsoluteGradeInput = z.infer<typeof voteAbsoluteGradeSchema>;
