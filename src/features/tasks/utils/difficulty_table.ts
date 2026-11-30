import { classifyContest } from '#lib/contests/index.js';
import type { ContestType } from '#lib/contests/types/contest.js';
import { TaskGrade, taskGradeValues, type TaskResults } from '#lib/types/task.js';
import { compareByContestIdAndTaskId } from '#lib/utils/task.js';
import { filterTasksBySearch } from '#lib/utils/task_filter.js';

export type DifficultyFilters = {
  contestTypes: ReadonlySet<ContestType> | 'all';
  query: string;
  hideAccepted: boolean;
};

type DifficultyGroup = {
  grade: TaskGrade;
  matchingTasks: TaskResults;
  visibleTasks: TaskResults;
};

export type DifficultyGroups = DifficultyGroup[];

const grades = [
  ...taskGradeValues.filter((grade) => grade !== TaskGrade.PENDING),
  TaskGrade.PENDING,
];

export function buildDifficultyGroups(
  tasks: TaskResults,
  { contestTypes, query, hideAccepted }: DifficultyFilters,
): DifficultyGroups {
  const contestTasks =
    contestTypes === 'all'
      ? tasks
      : tasks.filter((task) => {
          const contestType = classifyContest(task.contest_id);
          return contestType !== null && contestTypes.has(contestType);
        });
  const searchTasks = query.trim()
    ? filterTasksBySearch(contestTasks, query, contestTasks.length)
    : contestTasks;

  const tasksByGrade = new Map<TaskGrade, TaskResults>();
  for (const task of searchTasks.toSorted(compareByContestIdAndTaskId)) {
    const group = tasksByGrade.get(task.grade);
    if (group) {
      group.push(task);
    } else {
      tasksByGrade.set(task.grade, [task]);
    }
  }

  return grades.flatMap((grade) => {
    const matchingTasks = tasksByGrade.get(grade);
    if (!matchingTasks) {
      return [];
    }

    return {
      grade,
      matchingTasks,
      visibleTasks: hideAccepted
        ? matchingTasks.filter((task) => task.status_name !== 'ac')
        : matchingTasks,
    };
  });
}
