import { describe, expect, test } from 'vitest';

import { TaskGrade } from '#lib/types/task.js';

import { getDifficultyVoteGrades } from './difficulty_vote_grades';

describe('getDifficultyVoteGrades', () => {
  test('lists the official grade and up to two adjacent grades in each direction', () => {
    expect(getDifficultyVoteGrades(TaskGrade.Q2)).toEqual(['Q4', 'Q3', 'Q2', 'Q1', 'D1']);
  });

  test('clips the range at both ends of the grade scale', () => {
    expect(getDifficultyVoteGrades(TaskGrade.Q11)).toEqual(['Q11', 'Q10', 'Q9']);
    expect(getDifficultyVoteGrades(TaskGrade.D6)).toEqual(['D4', 'D5', 'D6']);
  });

  test('lists all assignable grades for an ungraded task', () => {
    expect(getDifficultyVoteGrades(TaskGrade.PENDING)).toHaveLength(17);
    expect(getDifficultyVoteGrades(TaskGrade.PENDING)).not.toContain('PENDING');
  });
});
