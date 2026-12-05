import { TaskGrade, taskGradeValues, type TaskResults } from '#lib/types/task.js';
import { compareByContestIdAndTaskId } from '#lib/utils/task.js';
import { filterTasksBySearch } from '#lib/utils/task_filter.js';

import {
  contestTableProviderGroups,
  type ContestTableProviderGroups,
} from './contest-table/contest_table_provider_groups';

export type DifficultyFilters = {
  contestGroups: ReadonlySet<ContestTableProviderGroups> | 'all';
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
  { contestGroups, query, hideAccepted }: DifficultyFilters,
): DifficultyGroups {
  const searchTasks = query.trim() ? filterTasksBySearch(tasks, query, tasks.length) : tasks;
  const contestTasks =
    contestGroups === 'all'
      ? searchTasks
      : [
          ...new Set(
            [...contestGroups].flatMap((group) =>
              contestTableProviderGroups[group]
                .getAllProviders()
                .flatMap((provider) => provider.filter(searchTasks)),
            ),
          ),
        ];

  const tasksByGrade = new Map<TaskGrade, TaskResults>();
  for (const task of contestTasks.toSorted(compareByContestIdAndTaskId)) {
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
