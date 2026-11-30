import type { TaskGrade } from '#lib/types/task.js';

export type GradeAutoConfirmation = {
  id: string;
  taskId: string;
  grade: TaskGrade;
  confirmedAt: Date;
  acknowledgedAt: Date | null;
  task: { title: string };
};

export type GradeAutoConfirmations = GradeAutoConfirmation[];
