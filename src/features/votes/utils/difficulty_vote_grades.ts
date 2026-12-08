import { TaskGrade } from '#lib/types/task.js';
import { nonPendingGrades } from './grade_options';

const MAX_STEPS_FROM_OFFICIAL_GRADE = 2;

export function getDifficultyVoteGrades(officialGrade: TaskGrade): readonly TaskGrade[] {
  if (officialGrade === TaskGrade.PENDING) {
    return nonPendingGrades;
  }

  const index = nonPendingGrades.indexOf(officialGrade);
  return nonPendingGrades.slice(
    Math.max(0, index - MAX_STEPS_FROM_OFFICIAL_GRADE),
    index + MAX_STEPS_FROM_OFFICIAL_GRADE + 1,
  );
}
