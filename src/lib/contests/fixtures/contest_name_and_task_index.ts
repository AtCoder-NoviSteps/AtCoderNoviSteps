import { createTestCase, zip } from '../../../test/lib/common/test_helpers';
import {
  getPastContestLabel,
  getJoiContestLabel,
  getAtCoderUniversityContestLabel,
  PAST_TRANSLATIONS,
} from '#lib/contests/index.js';

export type TestCaseForContestNameAndTaskIndex = {
  contestId: string;
  taskTableIndex: string;
  // Only NoJudge cases set it; the label otherwise depends on contestId alone.
  taskId?: string;
  expected: string;
};

const createTestCaseForContestNameAndTaskIndex = createTestCase<TestCaseForContestNameAndTaskIndex>;

const generateAbcTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(
      `ABC ${contestId}, task ${taskIndex}`,
    )({
      contestId: `abc${contestId}`,
      taskTableIndex: taskIndex,
      expected: `ABC ${contestId} - ${taskIndex}`,
    });

    return testCase;
  });
};

export const abc = generateAbcTestCases(
  ['001', '001', '001', '001', '002', '099', '100', '101', '200', '201', '365', '999'],
  ['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'A'],
);

export const apg4b = [
  createTestCaseForContestNameAndTaskIndex('APG4b, task EX1')({
    contestId: 'APG4b',
    taskTableIndex: 'EX1',
    expected: 'APG4b - EX1',
  }),
  createTestCaseForContestNameAndTaskIndex('APG4b, task EX2')({
    contestId: 'APG4b',
    taskTableIndex: 'EX2',
    expected: 'APG4b - EX2',
  }),
  createTestCaseForContestNameAndTaskIndex('APG4b, task EX10')({
    contestId: 'APG4b',
    taskTableIndex: 'EX10',
    expected: 'APG4b - EX10',
  }),
  createTestCaseForContestNameAndTaskIndex('APG4bPython, EX1')({
    contestId: 'APG4bPython',
    taskTableIndex: 'EX1',
    expected: 'APG4bPython - EX1',
  }),
];

export const typical90 = [
  createTestCaseForContestNameAndTaskIndex('Typical90, task 001')({
    contestId: 'typical90',
    taskTableIndex: '001',
    expected: '競プロ典型 90 問 - 001',
  }),
  createTestCaseForContestNameAndTaskIndex('Typical90, task 002')({
    contestId: 'typical90',
    taskTableIndex: '002',
    expected: '競プロ典型 90 問 - 002',
  }),
  createTestCaseForContestNameAndTaskIndex('Typical90, task 010')({
    contestId: 'typical90',
    taskTableIndex: '010',
    expected: '競プロ典型 90 問 - 010',
  }),
  createTestCaseForContestNameAndTaskIndex('Typical90, task 090')({
    contestId: 'typical90',
    taskTableIndex: '090',
    expected: '競プロ典型 90 問 - 090',
  }),
];

const generatePastTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(`PAST, ${contestId} ${taskIndex}`)({
      contestId: `${contestId}`,
      taskTableIndex: `${taskIndex}`,
      expected: `${getPastContestLabel(PAST_TRANSLATIONS, contestId)} - ${taskIndex}`,
    });

    return testCase;
  });
};

const PAST_TEST_DATA = {
  // 1st
  'past201912-open': {
    contestId: 'past201912-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  // 2nd
  'past202004-open': {
    contestId: 'past202004-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  // 3rd
  'past202005-open': {
    contestId: 'past202005-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  // 9th
  'past202112-open': {
    contestId: 'past202112-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  // 10th
  'past202203-open': {
    contestId: 'past202203-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  // 14th
  'past202303-open': {
    contestId: 'past202303-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  'past15-open': {
    contestId: 'past15-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  'past16-open': {
    contestId: 'past16-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
  'past17-open': {
    contestId: 'past17-open',
    tasks: ['A', 'B', 'C', 'M', 'N', 'O'],
  },
};

export const past = Object.entries(PAST_TEST_DATA).flatMap(([contestId, tasks]) =>
  generatePastTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
);

const generateJoiTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(`JOI, ${contestId} ${taskIndex}`)({
      contestId: `${contestId}`,
      taskTableIndex: `${taskIndex}`,
      expected: `${getJoiContestLabel(contestId)} - ${taskIndex}`,
    });

    return testCase;
  });
};

const JOI_TEST_DATA = {
  joi2006yo: {
    contestId: 'joi2006yo',
    tasks: ['A', 'B', 'C', 'D', 'E'],
  },
  joi2007yo: {
    contestId: 'joi2007yo',
    tasks: ['A', 'B', 'E', 'F'],
  },
  joi2018yo: {
    contestId: 'joi2018yo',
    tasks: ['A', 'B', 'F'],
  },
  joi2024yo1c: {
    contestId: 'joi2024yo1c',
    tasks: ['A', 'B', 'C', 'D'],
  },
  joi2025yo1a: {
    contestId: 'joi2025yo1a',
    tasks: ['A', 'B', 'D'],
  },
  joi2025yo1b: {
    contestId: 'joi2025yo1b',
    tasks: ['A', 'B', 'D'],
  },
  joi2023yo2: {
    contestId: 'joi2023yo2',
    tasks: ['A', 'B', 'C', 'D', 'E'],
  },
  joi2024yo2: {
    contestId: 'joi2024yo2',
    tasks: ['A', 'B', 'E'],
  },
  joi2006ho: {
    contestId: 'joi2006ho',
    tasks: ['A', 'B', 'C', 'D', 'E'],
  },
  joi2007ho: {
    contestId: 'joi2007ho',
    tasks: ['A', 'B', 'E'],
  },
  joi2023ho: {
    contestId: 'joi2023ho',
    tasks: ['A', 'B', 'E'],
  },
  joi2024ho: {
    contestId: 'joi2024ho',
    tasks: ['A', 'B', 'E'],
  },
  joi2026sf: {
    contestId: 'joi2026sf',
    tasks: ['A', 'B', 'F'],
  },
  joisc2007: {
    contestId: 'joisc2007',
    tasks: ['anagra', 'buildi', 'salt', 'score'],
  },
  joisc2008: {
    contestId: 'joisc2008',
    tasks: ['belt', 'typhoon'],
  },
  joisc2022: {
    contestId: 'joisc2022',
    tasks: ['A', 'B', 'K', 'L'],
  },
  joisp2023: {
    contestId: 'joisp2023',
    tasks: ['A', 'B', 'K', 'L'],
  },
  joisp2024: {
    contestId: 'joisp2024',
    tasks: ['A', 'B', 'K', 'L'],
  },
  joiopen2024: {
    contestId: 'joiopen2024',
    tasks: ['A', 'B', 'C'],
  },
  'joig2021-open': {
    contestId: 'joig2021-open',
    tasks: ['A', 'B', 'C', 'D', 'E', 'F'],
  },
  'joig2022-open': {
    contestId: 'joig2022-open',
    tasks: ['A', 'B', 'F'],
  },
  'joig2023-open': {
    contestId: 'joig2023-open',
    tasks: ['A', 'B', 'F'],
  },
  // Note: Contest ID pattern changed from joisc to joisp starting from 2023
  joigsc2022: {
    contestId: 'joigsc2022',
    tasks: ['A', 'B', 'H'],
  },
  joigsp2023: {
    contestId: 'joigsp2023',
    tasks: ['A', 'B', 'H'],
  },
  joigsp2024: {
    contestId: 'joigsp2024',
    tasks: ['A', 'B', 'H'],
  },
};

export const joi = Object.entries(JOI_TEST_DATA).flatMap(([contestId, tasks]) =>
  generateJoiTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
);

export const tessokuBook = [
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task A01')({
    contestId: 'tessoku-book',
    taskTableIndex: 'A01',
    expected: '競技プログラミングの鉄則 - A01',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task A10')({
    contestId: 'tessoku-book',
    taskTableIndex: 'A10',
    expected: '競技プログラミングの鉄則 - A10',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task A77')({
    contestId: 'tessoku-book',
    taskTableIndex: 'A77',
    expected: '競技プログラミングの鉄則 - A77',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task B01')({
    contestId: 'tessoku-book',
    taskTableIndex: 'B01',
    expected: '競技プログラミングの鉄則 - B01',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task B10')({
    contestId: 'tessoku-book',
    taskTableIndex: 'B10',
    expected: '競技プログラミングの鉄則 - B10',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task B69')({
    contestId: 'tessoku-book',
    taskTableIndex: 'B69',
    expected: '競技プログラミングの鉄則 - B69',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task C01')({
    contestId: 'tessoku-book',
    taskTableIndex: 'C01',
    expected: '競技プログラミングの鉄則 - C01',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task C10')({
    contestId: 'tessoku-book',
    taskTableIndex: 'C10',
    expected: '競技プログラミングの鉄則 - C10',
  }),
  createTestCaseForContestNameAndTaskIndex('Tessoku Book, Task C20')({
    contestId: 'tessoku-book',
    taskTableIndex: 'C20',
    expected: '競技プログラミングの鉄則 - C20',
  }),
];

export const mathAndAlgorithm = [
  createTestCaseForContestNameAndTaskIndex('Math and algorithm, task 001')({
    contestId: 'math-and-algorithm',
    taskTableIndex: '001',
    expected: 'アルゴリズムと数学 - 001',
  }),
  createTestCaseForContestNameAndTaskIndex('Math and algorithm, task 002')({
    contestId: 'math-and-algorithm',
    taskTableIndex: '002',
    expected: 'アルゴリズムと数学 - 002',
  }),
  createTestCaseForContestNameAndTaskIndex('Math and algorithm, task 010')({
    contestId: 'math-and-algorithm',
    taskTableIndex: '010',
    expected: 'アルゴリズムと数学 - 010',
  }),
  createTestCaseForContestNameAndTaskIndex('Math and algorithm, task 099')({
    contestId: 'math-and-algorithm',
    taskTableIndex: '099',
    expected: 'アルゴリズムと数学 - 099',
  }),
  createTestCaseForContestNameAndTaskIndex('Math and algorithm, task 100')({
    contestId: 'math-and-algorithm',
    taskTableIndex: '100',
    expected: 'アルゴリズムと数学 - 100',
  }),
  createTestCaseForContestNameAndTaskIndex('Math and algorithm, task 104')({
    contestId: 'math-and-algorithm',
    taskTableIndex: '104',
    expected: 'アルゴリズムと数学 - 104',
  }),
];

export const awc = [
  createTestCaseForContestNameAndTaskIndex('AWC 0001, task A')({
    contestId: 'awc0001',
    taskTableIndex: 'A',
    expected: 'AWC 0001 - A',
  }),
  createTestCaseForContestNameAndTaskIndex('AWC 0001, task E')({
    contestId: 'awc0001',
    taskTableIndex: 'E',
    expected: 'AWC 0001 - E',
  }),
  createTestCaseForContestNameAndTaskIndex('AWC 0002, task A')({
    contestId: 'awc0002',
    taskTableIndex: 'A',
    expected: 'AWC 0002 - A',
  }),
  createTestCaseForContestNameAndTaskIndex('AWC 0002, task E')({
    contestId: 'awc0002',
    taskTableIndex: 'E',
    expected: 'AWC 0002 - E',
  }),
  createTestCaseForContestNameAndTaskIndex('AWC 9999, task E')({
    contestId: 'awc9999',
    taskTableIndex: 'E',
    expected: 'AWC 9999 - E',
  }),
];

const generateArcTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(
      `ARC ${contestId}, task ${taskIndex}`,
    )({
      contestId: `arc${contestId}`,
      taskTableIndex: taskIndex,
      expected: `ARC ${contestId} - ${taskIndex}`,
    });

    return testCase;
  });
};

export const arc = generateArcTestCases(
  ['001', '002', '057', '058', '099', '100', '101', '103', '104', '105', '182', '183'],
  ['A', 'B', 'C', 'D', 'E', 'F', 'C', 'D', 'A', 'B', 'C', 'D'],
);

const generateAgcTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(
      `AGC ${contestId}, task ${taskIndex}`,
    )({
      contestId: `agc${contestId}`,
      taskTableIndex: taskIndex,
      expected: `AGC ${contestId} - ${taskIndex}`,
    });

    return testCase;
  });
};

// HACK: Currently limited to UTPC contests as a pilot implementation.
// TODO: Extend support for other university contests (e.g., ICPC regional contests)
// after validating the current implementation.
/**
 * Represents the test data for a university contest.
 *
 * @interface UniversityContestTestData
 * @property {string} contestId - The unique identifier for the contest.
 * @property {string[]} tasks - An array of task identifiers associated with the contest.
 */
interface UniversityContestTestData {
  contestId: string;
  tasks: string[];
}

/**
 * Represents a collection of university contest test data.
 * Each key is a string representing the contest name or identifier,
 * and the value is an object containing the test data for that specific contest.
 */
interface UniversityContestsTestData {
  [key: string]: UniversityContestTestData;
}

// Note:
// KUPC contests on AtCoder: 2012-2021 and 2024- (not held during 2022-2023)
// UTPC contests on AtCoder: 2011-2014 and 2020-2023 (not held during 2015-2019)
// TTPC contests on AtCoder: 2015, 2019, 2022-
// TUPC contests on AtCoder: 2022-
//
// See:
// https://kenkoooo.com/atcoder/resources/contests.json
type KupcYear = '2012' | '2013' | '2014' | '2019' | '2020' | '2021' | '2024';
type KupcTaskPatterns = {
  [K in KupcYear]: string[];
};

const KUPC_TASK_PATTERNS: KupcTaskPatterns = {
  '2012': ['A', 'B', 'C', 'G', 'H', 'I'],
  '2013': ['A', 'B', 'C', 'I', 'J', 'K'],
  '2014': ['A', 'B', 'C', 'J', 'K', 'L'],
  '2019': ['A', 'B', 'C', 'J', 'K', 'L'],
  '2020': ['A', 'B', 'C', 'K', 'L', 'M'],
  '2021': ['A', 'B', 'C', 'K', 'L', 'M'],
  '2024': ['A', 'B', 'C', 'N', 'O', 'P'],
};

const KUPC_YEARS = [2012, 2013, 2014, 2019, 2020, 2021, 2024];
const KUPC_TEST_DATA: UniversityContestsTestData = Object.fromEntries(
  KUPC_YEARS.map((year) => [
    `kupc${year}`,
    {
      contestId: `kupc${year}`,
      tasks: KUPC_TASK_PATTERNS[year.toString() as keyof KupcTaskPatterns],
    },
  ]),
) as UniversityContestsTestData;

type UtpcTaskPatterns = {
  '2011-2014': string[];
  '2020': string[];
  '2021': string[];
  '2022': string[];
  '2023': string[];
};

const UTPC_TASK_PATTERNS: UtpcTaskPatterns = {
  '2011-2014': ['A', 'B', 'C', 'J', 'K', 'L'],
  '2020': ['A', 'B', 'C', 'K', 'L', 'M'],
  '2021': ['A', 'B', 'C', 'L', 'M', 'N'],
  '2022': ['A', 'B', 'C', 'M', 'N', 'O'],
  '2023': ['A', 'B', 'C', 'O', 'P', 'Q'],
};

const UTPC_TEST_DATA: UniversityContestsTestData = Object.fromEntries(
  Array.from({ length: 13 }, (_, i) => 2011 + i)
    .filter((year) => year <= 2014 || year >= 2020)
    .map((year) => [
      `utpc${year}`,
      {
        contestId: `utpc${year}`,
        tasks:
          UTPC_TASK_PATTERNS[
            year >= 2020 ? (year.toString() as keyof UtpcTaskPatterns) : '2011-2014'
          ],
      },
    ]),
) as UniversityContestsTestData;

type TtpcYear = '2015' | '2019' | '2022' | '2023';
type TtpcTaskPatterns = {
  [K in TtpcYear]: string[];
};

const TTPC_TASK_PATTERNS: TtpcTaskPatterns = {
  '2015': ['A', 'B', 'C', 'N', 'O', 'P'],
  '2019': ['A', 'B', 'C', 'M', 'N', 'O'],
  '2022': ['A', 'B', 'C', 'M', 'N', 'O'],
  '2023': ['A', 'B', 'C', 'N', 'O', 'P'],
};

const TTPC_YEARS = [2015, 2019, 2022, 2023];
const TTPC_TEST_DATA: UniversityContestsTestData = Object.fromEntries(
  TTPC_YEARS.map((year) => [
    `ttpc${year}`,
    {
      contestId: `ttpc${year}`,
      tasks: TTPC_TASK_PATTERNS[year.toString() as keyof TtpcTaskPatterns],
    },
  ]),
) as UniversityContestsTestData;

type TupcYear = '2022' | '2023';
type TupcTaskPatterns = {
  [K in TupcYear]: string[];
};

const TUPC_TASK_PATTERNS: TupcTaskPatterns = {
  '2022': ['A', 'B', 'C', 'M', 'N', 'O'],
  '2023': ['A', 'B', 'C', 'N', 'O', 'P'],
};

const TUPC_TEST_DATA: UniversityContestsTestData = Object.fromEntries(
  Array.from({ length: 2 }, (_, i) => 2022 + i).map((year) => [
    `tupc${year}`,
    {
      contestId: `tupc${year}`,
      tasks: TUPC_TASK_PATTERNS[year.toString() as keyof TupcTaskPatterns],
    },
  ]),
) as UniversityContestsTestData;

const generateUniversityTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(
      `${getAtCoderUniversityContestLabel(contestId)} ${taskIndex}`,
    )({
      contestId: `${contestId}`,
      taskTableIndex: taskIndex,
      expected: `${getAtCoderUniversityContestLabel(contestId)} - ${taskIndex}`,
    });

    return testCase;
  });
};

const ALL_UNIVERSITY_TEST_DATA: UniversityContestsTestData = {
  ...KUPC_TEST_DATA,
  ...UTPC_TEST_DATA,
  ...TTPC_TEST_DATA,
  ...TUPC_TEST_DATA,
};

export const universities = Object.entries(ALL_UNIVERSITY_TEST_DATA).flatMap(([contestId, tasks]) =>
  generateUniversityTestCases(
    tasks.tasks.map(() => contestId),
    tasks.tasks,
  ),
);

export const agc = generateAgcTestCases(
  ['001', '002', '009', '010', '011', '066', '067'],
  ['A', 'B', 'C', 'D', 'E', 'F', 'E'],
);

/**
 * Test cases for AOJ Courses
 * - ITP1: Introduction to Programming I
 * - ALDS1: Algorithms and Data Structures I
 * - ITP2: Introduction to Programming II
 * - DPL: Discrete Optimization Problems
 * - GRL: Graph Algorithms
 * - DSL: Data Set and Queries
 * - CGL: Computational Geometry
 * - NTL: Number Theory
 */
const AOJ_COURSES_TEST_DATA = {
  ITP1: {
    contestId: 'ITP1',
    tasks: ['1_A', '1_B', '1_D', '2_A', '2_D', '9_A', '9_D', '10_A', '10_D', '11_A', '11_D'],
  },
  ALDS1: {
    contestId: 'ALDS1',
    tasks: ['1_A', '1_B', '1_D', '15_A', '15_B'],
  },
  ITP2: {
    contestId: 'ITP2',
    tasks: ['1_A', '1_D', '11_A', '11_D'],
  },
  DPL: {
    contestId: 'DPL',
    tasks: ['1_A', '1_I', '5_A', '5_L'],
  },
  GRL: {
    contestId: 'GRL',
    tasks: ['1_A', '1_C', '6_B', '7_A'],
  },
  DSL: {
    contestId: 'DSL',
    tasks: ['1_A', '2_H'],
  },
  CGL: {
    contestId: 'CGL',
    tasks: ['1_A', '7_I'],
  },
  NTL: {
    contestId: 'NTL',
    tasks: ['1_A', '2_F'],
  },
};

// Literal labels so the expected values do not depend on getAojContestLabel.
const AOJ_COURSE_LABELS: Record<string, string> = {
  ITP1: 'プログラミング入門',
  ALDS1: 'アルゴリズムとデータ構造入門',
  ITP2: 'プログラミング応用',
  DPL: '組み合わせ最適化',
  GRL: 'グラフ',
  DSL: 'データ構造',
  CGL: '計算幾何学',
  NTL: '整数論',
};

const generateAojCoursesTestCases = (
  contestIds: string[],
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(
      `AOJ Courses, ${contestId} ${taskIndex}`,
    )({
      contestId: `${contestId}`,
      taskTableIndex: `${contestId}_${taskIndex}`,
      expected: `${AOJ_COURSE_LABELS[contestId]} - ${contestId}_${taskIndex}（AOJ）`,
    });

    return testCase;
  });
};

export const aojCourses = Object.entries(AOJ_COURSES_TEST_DATA).flatMap(([contestId, tasks]) =>
  generateAojCoursesTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
);

/**
 * Test cases for AOJ PCK (パソコン甲子園) contests
 * Includes both preliminary (予選) and final (本選) rounds
 * Format: {round}{year} - {problemIndex}
 */
const AOJ_PCK_TEST_DATA = {
  Final2026: { contestId: 'Final2026', tasks: ['1', '13'] },
  Prelim2026: { contestId: 'Prelim2026', tasks: ['1', '3', '12'] },
  Final2025: { contestId: 'Final2025', tasks: ['1', '13'] },
  Prelim2004: {
    contestId: 'Prelim2004',
    tasks: ['1', '17'],
  },
  Prelim2005: {
    contestId: 'Prelim2005',
    tasks: ['1', '20'],
  },
  Prelim2022: {
    contestId: 'Prelim2022',
    tasks: ['1', '11'],
  },
  Prelim2023: {
    contestId: 'Prelim2023',
    tasks: ['1', '2', '11'],
  },
  Final2003: {
    contestId: 'Final2003',
    tasks: ['1', '29'],
  },
  Final2004: {
    contestId: 'Final2004',
    tasks: ['1', '30'],
  },
  Final2022: {
    contestId: 'Final2022',
    tasks: ['1', '12'],
  },
  Final2023: {
    contestId: 'Final2023',
    tasks: ['1', '13'],
  },
};

type PckRound = 'Prelim' | 'Final';
type PckYear = '2003' | '2004' | '2005' | '2022' | '2023' | '2025' | '2026';
type PckContestId = `${PckRound}${PckYear}`;
type PckContestIds = PckContestId[];

const generateAojPckTestCases = (
  contestIds: PckContestIds,
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    const testCase = createTestCaseForContestNameAndTaskIndex(
      `AOJ, PCK${contestId} - ${taskIndex}`,
    )({
      contestId: `PCK${contestId}`,
      taskTableIndex: taskIndex,
      expected: `パソコン甲子園${contestId.replace('Prelim', ' 予選 ').replace('Final', ' 本選 ')} - ${taskIndex}（AOJ）`,
    });

    return testCase;
  });
};

export const aojPck = Object.entries(AOJ_PCK_TEST_DATA).flatMap(([contestId, tasks]) =>
  generateAojPckTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
);

/**
 * Test cases for AOJ JAG contests
 * Includes both preliminary (模擬国内予選) and regional (模擬アジア地区予選) rounds
 * Format: {round}{year} - {problemId}
 *  - Task ID format:
 *  - Recent contests (2021+): 33xx-33xx
 *  - Older contests (2005-2006): 20xx-20xx
 */
const AOJ_JAG_TEST_DATA = {
  Prelim2005: {
    contestId: 'Prelim2005',
    tasks: ['2006', '2007', '2011'],
  },
  Prelim2006: {
    contestId: 'Prelim2006',
    tasks: ['2000', '2001', '2005'],
  },
  Prelim2023: {
    contestId: 'Prelim2023',
    tasks: ['3358', '3359', '3365'],
  },
  Prelim2024: {
    contestId: 'Prelim2024',
    tasks: ['3386', '3387', '3394'],
  },
  Regional2005: {
    contestId: 'Regional2005',
    tasks: ['2024', '2025', '2029'],
  },
  Regional2006: {
    contestId: 'Regional2006',
    tasks: ['2030', '2031', '2038'],
  },
  Regional2017: {
    contestId: 'Regional2017',
    tasks: ['2856', '2857', '2866'],
  },
  Regional2020: {
    contestId: 'Regional2020',
    tasks: ['3218', '3219', '3228'],
  },
  Regional2021: {
    contestId: 'Regional2021',
    tasks: ['3300', '3301', '3310'],
  },
  Regional2022: {
    contestId: 'Regional2022',
    tasks: ['3346', '3347', '3357'],
  },
};

// Note: Test cases cover years when JAG contests were actually held
// Prelims: 2005-2006, 2009-2011, 2020-2024
// Regionals: 2005-2006, 2009-2011, 2016-2017, 2020-2022
type JagRound = 'Prelim' | 'Regional';
type JagYear =
  | '2005'
  | '2006'
  | '2009'
  | '2010'
  | '2011'
  | '2017'
  | '2020'
  | '2021'
  | '2022'
  | '2023'
  | '2024';
type JagContestId = `${JagRound}${JagYear}`;
type JagContestIds = JagContestId[];

const generateContestTestCases = <T extends string>(
  contestIds: T[],
  taskIndices: string[],
  formattedName: (contestId: T, taskIndex: string) => string,
  expectedFormat: (contestId: T, taskIndex: string) => string,
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    return createTestCaseForContestNameAndTaskIndex(formattedName(contestId, taskIndex))({
      contestId: `JAG${contestId}`,
      taskTableIndex: taskIndex,
      expected: expectedFormat(contestId, taskIndex),
    });
  });
};

const generateAojJagTestCases = (contestIds: JagContestIds, taskIndices: string[]) =>
  generateContestTestCases(
    contestIds,
    taskIndices,
    (contestId, taskIndex) => `AOJ, JAG${contestId} - ${taskIndex}`,
    (contestId, taskIndex) =>
      `JAG${contestId.replace('Prelim', ' 模擬国内 ').replace('Regional', ' 模擬地区 ')} - ${taskIndex}（AOJ）`,
  );

const generateAojJagCampTestCases = (contestIds: string[], taskIndices: string[]) =>
  generateContestTestCases(
    contestIds,
    taskIndices,
    (contestId, taskIndex) => `AOJ, JAG${contestId} - ${taskIndex}`,
    (contestId, taskIndex) =>
      `JAG${contestId
        .replace('Summer', ' 夏合宿 ')
        .replace('Winter', ' 冬合宿 ')
        .replace('Spring', ' 春合宿 ')
        .replace('-day', ' Day')} - ${taskIndex}（AOJ）`,
  );

const AOJ_JAG_CAMP_TEST_DATA: Record<string, { tasks: string[] }> = {
  'Summer2006-day2': { tasks: ['2058', '2059', '2060'] },
  Winter2009: { tasks: ['2479', '2480', '2481'] },
  Spring2012: { tasks: ['2389', '2390', '2391'] },
  'Summer2012-day3A': { tasks: ['2434', '2435', '2436'] },
};

export const aojJag = [
  ...Object.entries(AOJ_JAG_TEST_DATA).flatMap(([contestId, tasks]) =>
    generateAojJagTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
  ),
  ...Object.entries(AOJ_JAG_CAMP_TEST_DATA).flatMap(([contestId, tasks]) =>
    generateAojJagCampTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
  ),
];

/**
 * Test cases for AOJ ICPC contests
 * Includes both preliminary (国内予選) and regional (アジア地区) rounds
 * Format: ICPC{Round}{Year} - {problemId}
 */
const AOJ_ICPC_TEST_DATA = {
  Prelim2023: {
    contestId: 'Prelim2023',
    tasks: ['1664', '1665'],
  },
  Prelim2024: {
    contestId: 'Prelim2024',
    tasks: ['1672', '1673'],
  },
  Regional2023: {
    contestId: 'Regional2023',
    tasks: ['1444', '1445'],
  },
  Regional2024: {
    contestId: 'Regional2024',
    tasks: ['1455', '1456'],
  },
  Regional2025: {
    contestId: 'Regional2025',
    tasks: ['A', 'L'],
  },
  Regional2026: {
    contestId: 'Regional2026',
    tasks: ['A', 'M'],
  },
};

type IcpcRound = 'Prelim' | 'Regional';
type IcpcYear = '2023' | '2024' | '2025' | '2026';
type IcpcContestId = `${IcpcRound}${IcpcYear}`;
type IcpcContestIds = IcpcContestId[];

const generateAojIcpcTestCases = (
  contestIds: IcpcContestIds,
  taskIndices: string[],
): { name: string; value: TestCaseForContestNameAndTaskIndex }[] => {
  return zip(contestIds, taskIndices).map(([contestId, taskIndex]) => {
    return createTestCaseForContestNameAndTaskIndex(`AOJ, ICPC${contestId} - ${taskIndex}`)({
      contestId: `ICPC${contestId}`,
      taskTableIndex: taskIndex,
      expected: `ICPC${contestId.replace('Prelim', ' 国内予選 ').replace('Regional', ' アジア地区 ')} - ${taskIndex}（AOJ）`,
    });
  });
};

export const aojIcpc = Object.entries(AOJ_ICPC_TEST_DATA).flatMap(([contestId, tasks]) =>
  generateAojIcpcTestCases(Array(tasks.tasks.length).fill(contestId), tasks.tasks),
);

const AOJ_UNIVERSITY_TEST_DATA = [
  {
    contestId: 'AOJ-RUPC2018-in-ACPC2018-day1',
    taskTableIndex: '2903',
    expected: 'RUPC 2018 in ACPC 2018 Day1 - 2903（AOJ）',
  },
  {
    contestId: 'AOJ-UAPC2019-in-RUPC2019-day2',
    taskTableIndex: '3058',
    expected: 'ACPC 2019 in RUPC 2019 Day2 - 3058（AOJ）',
  },
  {
    contestId: 'AOJ-HUPC2020-in-HUPC2020-day1',
    taskTableIndex: '3171',
    expected: 'HUPC 2020 in HUPC 2020 Day1 - 3171（AOJ）',
  },
  { contestId: 'AOJ-UAPC2003', taskTableIndex: '1000', expected: 'ACPC 2003 - 1000（AOJ）' },
  {
    contestId: 'AOJ-UAPC2011-summer',
    taskTableIndex: '1001',
    expected: 'ACPC 2011 Summer - 1001（AOJ）',
  },
  {
    contestId: 'AOJ-UAPC2012-day1',
    taskTableIndex: '1002',
    expected: 'ACPC 2012 Day1 - 1002（AOJ）',
  },
  {
    contestId: 'AOJ-OUPC2012-in-RUPC2012-day2',
    taskTableIndex: '2352',
    expected: 'OUPC 2012 in RUPC 2012 Day2 - 2352（AOJ）',
  },
  {
    contestId: 'AOJ-HUPC2014-in-RUPC2014-day3',
    taskTableIndex: '2581',
    expected: 'HUPC 2014 in RUPC 2014 Day3 - 2581（AOJ）',
  },
  {
    contestId: 'AOJ-RUPC2018-in-RUPC2018-day1',
    taskTableIndex: '2880',
    expected: 'RUPC 2018 in RUPC 2018 Day1 - 2880（AOJ）',
  },
  {
    contestId: 'AOJ-HUPC2023-in-OUPC2023-day2',
    taskTableIndex: '3369',
    expected: 'HUPC 2023 in OUPC 2023 Day2 - 3369（AOJ）',
  },
  {
    contestId: 'AOJ-UAPC2015-in-ACPC2015-day2',
    taskTableIndex: '1566',
    expected: 'ACPC 2015 in ACPC 2015 Day2 - 1566（AOJ）',
  },
  {
    contestId: 'AOJ-UAPC2017-in-ACPC2017-day2',
    taskTableIndex: '3022',
    expected: 'ACPC 2017 in ACPC 2017 Day2 - 3022（AOJ）',
  },
  {
    contestId: 'AOJ-RUPC2025-in-ACPC2025-day1',
    taskTableIndex: '3426',
    expected: 'RUPC 2025 in ACPC 2025 Day1 - 3426（AOJ）',
  },
  {
    contestId: 'AOJ-HUPC2018-in-ACPC2018-day3',
    taskTableIndex: '2893',
    expected: 'HUPC 2018 in ACPC 2018 Day3 - 2893（AOJ）',
  },
  {
    contestId: 'AOJ-UAPC2018-in-RUPC2018-day2',
    taskTableIndex: '3032',
    expected: 'ACPC 2018 in RUPC 2018 Day2 - 3032（AOJ）',
  },
  {
    contestId: 'AOJ-RUPC2017-in-ACPC2017-day1',
    taskTableIndex: '2835',
    expected: 'RUPC 2017 in ACPC 2017 Day1 - 2835（AOJ）',
  },
  {
    contestId: 'AOJ-HUPC2019-in-HUPC2019-day2',
    taskTableIndex: '2959',
    expected: 'HUPC 2019 in HUPC 2019 Day2 - 2959（AOJ）',
  },
  { contestId: 'AOJ-OUPC2020', taskTableIndex: '3215', expected: 'OUPC 2020 - 3215（AOJ）' },
  {
    contestId: 'AOJ-OUPC2024-day1',
    taskTableIndex: '3412',
    expected: 'OUPC 2024 Day1 - 3412（AOJ）',
  },
  {
    contestId: 'AOJ-HUPC2020-in-HUPC2020-day3',
    taskTableIndex: '3183',
    expected: 'HUPC 2020 in HUPC 2020 Day3 - 3183（AOJ）',
  },
  { contestId: 'AOJ-UTPC2010', taskTableIndex: '2207', expected: 'UTPC 2010 - 2207（AOJ）' },
  { contestId: 'AOJ-KUPC2011', taskTableIndex: 'I', expected: 'KUPC 2011 - I（AOJ）' },
];

export const aojUniversity = AOJ_UNIVERSITY_TEST_DATA.map(
  ({ contestId, taskTableIndex, expected }) =>
    createTestCaseForContestNameAndTaskIndex(`AOJ, ${contestId} - ${taskTableIndex}`)({
      contestId,
      taskTableIndex,
      expected,
    }),
);

// NoJudge tasks share AOJ contest ids but have no judge, so the label ends with （No Judge）.
export const noJudge = [
  createTestCaseForContestNameAndTaskIndex('NoJudge, JAGWinter2006-day2 - A')({
    contestId: 'JAGWinter2006-day2',
    taskTableIndex: 'A',
    taskId: 'NoJudge-JAGWinter2006-day2_a',
    expected: 'JAG 冬合宿 2006 Day2 - A（No Judge）',
  }),
  createTestCaseForContestNameAndTaskIndex('NoJudge, JAGRegional2005 - C')({
    contestId: 'JAGRegional2005',
    taskTableIndex: 'C',
    taskId: 'NoJudge-JAGRegional2005_c',
    expected: 'JAG 模擬地区 2005 - C（No Judge）',
  }),
];
