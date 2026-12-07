import { TaskGrade, taskGradeValues, type TaskResults } from '#lib/types/task.js';
import { compareByContestIdAndTaskId } from '#lib/utils/task.js';
import { filterTasksBySearch } from '#lib/utils/task_filter.js';

import {
  contestTableProviderGroups,
  type ContestTableProviderGroups,
} from './contest-table/contest_table_provider_groups';

export type DifficultyFilters = {
  contestGroups: ReadonlySet<ContestTableProviderGroups>;
  query: string;
  hideAccepted: boolean;
};

type DifficultyGroup = {
  grade: TaskGrade;
  matchingTasks: TaskResults;
  visibleTasks: TaskResults;
};

export type DifficultyGroups = DifficultyGroup[];

const PAGE_SIZE = 50;

const grades = [
  ...taskGradeValues.filter((grade) => grade !== TaskGrade.PENDING),
  TaskGrade.PENDING,
];

export function toggleDifficultyContestGroup(
  selected: ReadonlySet<ContestTableProviderGroups>,
  group: ContestTableProviderGroups,
): Set<ContestTableProviderGroups> {
  const nextSelection = new Set(selected);

  if (nextSelection.has(group)) {
    nextSelection.delete(group);
  } else {
    nextSelection.add(group);
  }

  return nextSelection;
}

export function paginateDifficultyTasks(tasks: TaskResults, requestedPage: number) {
  const totalPages = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;

  return { currentPage, totalPages, rows: tasks.slice(start, start + PAGE_SIZE) };
}

export function buildDifficultyGroups(
  tasks: TaskResults,
  { contestGroups, query, hideAccepted }: DifficultyFilters,
): DifficultyGroups {
  const searchTasks = query.trim() ? filterTasksBySearch(tasks, query, tasks.length) : tasks;
  const contestTasks = [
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
    const contestRows = tasksByGrade.get(grade);

    if (!contestRows) {
      return [];
    }

    return {
      grade,
      matchingTasks: [...new Map(contestRows.map((task) => [task.task_id, task])).values()],
      visibleTasks: hideAccepted ? contestRows.filter((task) => !task.is_ac) : contestRows,
    };
  });
}
