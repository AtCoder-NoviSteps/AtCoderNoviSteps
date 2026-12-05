import { TaskGrade } from '#lib/types/task.js';
import { nonPendingGrades } from './grade_options';

const GRADE_RADIUS = 2;

export function getDifficultyVoteGrades(officialGrade: TaskGrade): readonly TaskGrade[] {
  if (officialGrade === TaskGrade.PENDING) {
    return nonPendingGrades;
  }

  const index = nonPendingGrades.indexOf(officialGrade);
  return nonPendingGrades.slice(Math.max(0, index - GRADE_RADIUS), index + GRADE_RADIUS + 1);
}
