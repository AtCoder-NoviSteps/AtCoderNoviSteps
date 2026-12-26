import { createTestCase } from '../../../test/lib/common/test_helpers';

export type TestCaseForContestNameLabel = {
  contestId: string;
  expected: string;
};

const createTestCaseForContestNameLabel = createTestCase<TestCaseForContestNameLabel>;

export const edpc = [
  createTestCaseForContestNameLabel('DP')({
    contestId: 'dp',
    expected: 'EDPC',
  }),
];

export const tdpc = [
  createTestCaseForContestNameLabel('TDPC')({
    contestId: 'tdpc',
    expected: 'TDPC',
  }),
];

export const ndpc = [
  createTestCaseForContestNameLabel('NDPC')({
    contestId: 'ndpc',
    expected: 'NDPC',
  }),
];

export const aclPractice = [
  createTestCaseForContestNameLabel('ACL Practice')({
    contestId: 'practice2',
    expected: 'ACL Practice',
  }),
];

export const atCoderJag = [
  createTestCaseForContestNameLabel('JAG Summer Camp 2018 Day2')({
    contestId: 'jag2018summer-day2',
    expected: 'JAG 夏合宿 2018 Day2',
  }),
  createTestCaseForContestNameLabel('JAG Summer Camp 2017 Day1')({
    contestId: 'jag2017summer-day1',
    expected: 'JAG 夏合宿 2017 Day1',
  }),
  createTestCaseForContestNameLabel('JAG Summer Camp 2015 Day3')({
    contestId: 'jag2015summer-day3',
    expected: 'JAG 夏合宿 2015 Day3',
  }),
  createTestCaseForContestNameLabel('JAG Summer Camp 2013 Day2 WarmUp')({
    contestId: 'jag2013summer-warmingup',
    expected: 'JAG 夏合宿 2013 Day2 WarmUp',
  }),
];

export const atCoderOthers = [
  createTestCaseForContestNameLabel('Chokudai SpeedRun 001')({
    contestId: 'chokudai_S001',
    expected: 'Chokudai SpeedRun 001',
  }),
  createTestCaseForContestNameLabel('Chokudai SpeedRun 002')({
    contestId: 'chokudai_S002',
    expected: 'Chokudai SpeedRun 002',
  }),
  createTestCaseForContestNameLabel('AtCoder Typical Contest 001')({
    contestId: 'atc001',
    expected: 'ATC 001',
  }),
  createTestCaseForContestNameLabel('square869120Contest #3')({
    contestId: 's8pc-3',
    expected: 'square869120Contest #3',
  }),
  createTestCaseForContestNameLabel('square869120Contest #4')({
    contestId: 's8pc-4',
    expected: 'square869120Contest #4',
  }),
  createTestCaseForContestNameLabel('第2回 ドワンゴからの挑戦状 予選')({
    contestId: 'dwango2016-prelims',
    expected: '第2回 ドワンゴからの挑戦状 予選',
  }),
  createTestCaseForContestNameLabel('CODE FESTIVAL 2015 エキシビション')({
    contestId: 'code-festival-2015-exhibition',
    expected: 'CODE FESTIVAL 2015 エキシビション',
  }),
  createTestCaseForContestNameLabel('codeFlyer （bitFlyer Programming Contest）')({
    contestId: 'bitflyer2018-qual',
    expected: 'codeFlyer （bitFlyer Programming Contest）',
  }),
  createTestCaseForContestNameLabel('技術室奥プログラミングコンテスト#4 Day2')({
    contestId: 'tkppc4-2',
    expected: '技術室奥プログラミングコンテスト#4 Day2',
  }),
  createTestCaseForContestNameLabel('パ研合宿2024 第1日「SpeedRun」')({
    contestId: 'pakencamp-2024-day1',
    expected: 'パ研合宿2024 第1日「SpeedRun」',
  }),
  createTestCaseForContestNameLabel('いろはちゃんコンテスト Day4')({
    contestId: 'iroha2019-day4',
    expected: 'いろはちゃんコンテスト Day4',
  }),
];

export const atCoderMainOfficialOnsite = [
  createTestCaseForContestNameLabel('World Tour Finals 2019')({
    contestId: 'wtf19',
    expected: 'World Tour Finals 2019',
  }),
  createTestCaseForContestNameLabel('World Tour Finals 2022 Day1')({
    contestId: 'wtf22-day1',
    expected: 'World Tour Finals 2022 Day1',
  }),
  createTestCaseForContestNameLabel('World Tour Finals 2022 Day2')({
    contestId: 'wtf22-day2',
    expected: 'World Tour Finals 2022 Day2',
  }),
  createTestCaseForContestNameLabel('World Tour Finals 2024')({
    contestId: 'awtf2024',
    expected: 'World Tour Finals 2024',
  }),
  createTestCaseForContestNameLabel('World Tour Finals 2025 Algorithm')({
    contestId: 'awtf2025algo',
    expected: 'World Tour Finals 2025 Algorithm',
  }),
  createTestCaseForContestNameLabel('World Tour Finals 2026 Algorithm')({
    contestId: 'awtf2026algo',
    expected: 'World Tour Finals 2026 Algorithm',
  }),
  createTestCaseForContestNameLabel('CodeQUEEN 2023 決勝')({
    contestId: 'codequeen2023-final-open',
    expected: 'CodeQUEEN 2023 決勝',
  }),
  createTestCaseForContestNameLabel('CodeQUEEN 2024 決勝')({
    contestId: 'codequeen2024-final-N9tn8QqD',
    expected: 'CodeQUEEN 2024 決勝',
  }),
  createTestCaseForContestNameLabel('CodeQUEEN 2025 決勝')({
    contestId: 'codequeen2025-final-Public',
    expected: 'CodeQUEEN 2025 決勝',
  }),
  createTestCaseForContestNameLabel('CodeQUEEN 2026 決勝')({
    contestId: 'codequeen2026-final-Public',
    expected: 'CodeQUEEN 2026 決勝',
  }),
  createTestCaseForContestNameLabel('全国統一プログラミング王決定戦本戦')({
    contestId: 'nikkei2019-final',
    expected: '全国統一プログラミング王決定戦本戦',
  }),
  createTestCaseForContestNameLabel('全国統一プログラミング王決定戦 エキシビジョン')({
    contestId: 'nikkei2019-ex',
    expected: '全国統一プログラミング王決定戦 エキシビジョン',
  }),
  createTestCaseForContestNameLabel('第二回全国統一プログラミング王決定戦本戦')({
    contestId: 'nikkei2019-2-final',
    expected: '第二回全国統一プログラミング王決定戦本戦',
  }),
  createTestCaseForContestNameLabel('第一回 AtCoder Japan Open -決勝-')({
    contestId: 'ajo2024-final',
    expected: '第一回 AtCoder Japan Open -決勝-',
  }),
  createTestCaseForContestNameLabel('第二回 AtCoder Japan Open -決勝-')({
    contestId: 'ajo2025-final-open',
    expected: '第二回 AtCoder Japan Open -決勝-',
  }),
  createTestCaseForContestNameLabel('第一回日本最強プログラマー学生選手権決勝')({
    contestId: 'jsc2019-final',
    expected: '第一回日本最強プログラマー学生選手権決勝',
  }),
  createTestCaseForContestNameLabel('第二回日本最強プログラマー学生選手権 エキシビジョン')({
    contestId: 'jsc2021ex',
    expected: '第二回日本最強プログラマー学生選手権 エキシビジョン',
  }),
  createTestCaseForContestNameLabel('第三回日本最強プログラマー学生選手権 -決勝-')({
    contestId: 'jsc2022-final-open',
    expected: '第三回日本最強プログラマー学生選手権 -決勝-',
  }),
  createTestCaseForContestNameLabel('第四回日本最強プログラマー学生選手権 -決勝-')({
    contestId: 'jsc2023-final',
    expected: '第四回日本最強プログラマー学生選手権 -決勝-',
  }),
  createTestCaseForContestNameLabel('第五回日本最強プログラマー学生選手権 -決勝-')({
    contestId: 'jsc2024-final',
    expected: '第五回日本最強プログラマー学生選手権 -決勝-',
  }),
  createTestCaseForContestNameLabel('第六回日本最強プログラマー学生選手権 -決勝-')({
    contestId: 'jsc2025-final',
    expected: '第六回日本最強プログラマー学生選手権 -決勝-',
  }),
  createTestCaseForContestNameLabel('第七回日本最強プログラマー学生選手権 -決勝-')({
    contestId: 'jsc2026-final',
    expected: '第七回日本最強プログラマー学生選手権 -決勝-',
  }),
];

export const mathAndAlgorithm = [
  createTestCaseForContestNameLabel('Math and Algorithm')({
    contestId: 'math-and-algorithm',
    expected: 'アルゴリズムと数学',
  }),
];

export const awc = [
  createTestCaseForContestNameLabel('AWC 0001')({
    contestId: 'awc0001',
    expected: 'AWC 0001',
  }),
  createTestCaseForContestNameLabel('AWC 0002')({
    contestId: 'awc0002',
    expected: 'AWC 0002',
  }),
  createTestCaseForContestNameLabel('AWC 9999')({
    contestId: 'awc9999',
    expected: 'AWC 9999',
  }),
];

export const fps24 = [
  createTestCaseForContestNameLabel('FPS 24')({
    contestId: 'fps-24',
    expected: 'FPS 24 題',
  }),
];

export const game24 = [
  createTestCaseForContestNameLabel('Game 24')({
    contestId: 'game-24',
    expected: '組合せゲーム 24 題',
  }),
];

export const aalc001 = [
  createTestCaseForContestNameLabel('AAL Contest 001')({
    contestId: 'aalc001',
    expected: "AAL Contest 001: Let's use segtree!",
  }),
];

export const aojCourses = [
  createTestCaseForContestNameLabel('AOJ, ITP1')({
    contestId: 'ITP1',
    expected: 'プログラミング入門',
  }),
  createTestCaseForContestNameLabel('AOJ, ALDS1')({
    contestId: 'ALDS1',
    expected: 'アルゴリズムとデータ構造入門',
  }),
  createTestCaseForContestNameLabel('AOJ, ITP2')({
    contestId: 'ITP2',
    expected: 'プログラミング応用',
  }),
  createTestCaseForContestNameLabel('AOJ, DPL')({
    contestId: 'DPL',
    expected: '組み合わせ最適化',
  }),
  createTestCaseForContestNameLabel('AOJ, GRL')({
    contestId: 'GRL',
    expected: 'グラフ',
  }),
  createTestCaseForContestNameLabel('AOJ, DSL')({
    contestId: 'DSL',
    expected: 'データ構造',
  }),
  createTestCaseForContestNameLabel('AOJ, CGL')({
    contestId: 'CGL',
    expected: '計算幾何学',
  }),
  createTestCaseForContestNameLabel('AOJ, NTL')({
    contestId: 'NTL',
    expected: '整数論',
  }),
];

export const aojPck = [
  createTestCaseForContestNameLabel('AOJ, PCK Final 2026')({
    contestId: 'PCKFinal2026',
    expected: 'パソコン甲子園 本選 2026',
  }),
  createTestCaseForContestNameLabel('AOJ, PCK Prelim 2026')({
    contestId: 'PCKPrelim2026',
    expected: 'パソコン甲子園 予選 2026',
  }),
  createTestCaseForContestNameLabel('AOJ, PCK Final 2025')({
    contestId: 'PCKFinal2025',
    expected: 'パソコン甲子園 本選 2025',
  }),
  createTestCaseForContestNameLabel('AOJ, PCK Prelim 2024')({
    contestId: 'PCKPrelim2024',
    expected: 'パソコン甲子園 予選 2024',
  }),
  createTestCaseForContestNameLabel('AOJ, PCK Final 2023')({
    contestId: 'PCKFinal2023',
    expected: 'パソコン甲子園 本選 2023',
  }),
  createTestCaseForContestNameLabel('AOJ, PCK Prelim 2005')({
    contestId: 'PCKPrelim2005',
    expected: 'パソコン甲子園 予選 2005',
  }),
  createTestCaseForContestNameLabel('AOJ, PCK Final 2004')({
    contestId: 'PCKFinal2004',
    expected: 'パソコン甲子園 本選 2004',
  }),
];

export const aojJag = [
  createTestCaseForContestNameLabel('AOJ, JAG Prelim 2016 A')({
    contestId: 'JAGPrelim2016A',
    expected: 'JAG 模擬国内 2016A',
  }),
  createTestCaseForContestNameLabel('AOJ, JAG Prelim 2016 B')({
    contestId: 'JAGPrelim2016B',
    expected: 'JAG 模擬国内 2016B',
  }),
  createTestCaseForContestNameLabel('AOJ, JAG Summer 2024 day2')({
    contestId: 'JAGSummer2024-day2',
    expected: 'JAG 夏合宿 2024 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, JAG Winter 2009')({
    contestId: 'JAGWinter2009',
    expected: 'JAG 冬合宿 2009',
  }),
  createTestCaseForContestNameLabel('AOJ, JAG Spring 2012')({
    contestId: 'JAGSpring2012',
    expected: 'JAG 春合宿 2012',
  }),
  createTestCaseForContestNameLabel('AOJ, JAG Summer 2012 day3A')({
    contestId: 'JAGSummer2012-day3A',
    expected: 'JAG 夏合宿 2012 Day3A',
  }),
];

export const aojIcpc = [
  createTestCaseForContestNameLabel('ICPC Regional 2026')({
    contestId: 'ICPCRegional2026',
    expected: 'ICPC アジア地区 2026',
  }),
  createTestCaseForContestNameLabel('ICPC Regional 2025')({
    contestId: 'ICPCRegional2025',
    expected: 'ICPC アジア地区 2025',
  }),
  createTestCaseForContestNameLabel('ICPC Prelim 2024')({
    contestId: 'ICPCPrelim2024',
    expected: 'ICPC 国内予選 2024',
  }),
  createTestCaseForContestNameLabel('ICPC Regional 2024')({
    contestId: 'ICPCRegional2024',
    expected: 'ICPC アジア地区 2024',
  }),
  createTestCaseForContestNameLabel('ICPC Prelim 2023')({
    contestId: 'ICPCPrelim2023',
    expected: 'ICPC 国内予選 2023',
  }),
  createTestCaseForContestNameLabel('ICPC Regional 2023')({
    contestId: 'ICPCRegional2023',
    expected: 'ICPC アジア地区 2023',
  }),
];

export const aojUniversity = [
  createTestCaseForContestNameLabel('AOJ, RUPC 2018 in ACPC 2018 Day1')({
    contestId: 'AOJ-RUPC2018-in-ACPC2018-day1',
    expected: 'RUPC 2018 in ACPC 2018 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, HUPC 2020 in HUPC 2020 Day1')({
    contestId: 'AOJ-HUPC2020-in-HUPC2020-day1',
    expected: 'HUPC 2020 in HUPC 2020 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2019 in RUPC 2019 Day2')({
    contestId: 'AOJ-UAPC2019-in-RUPC2019-day2',
    expected: 'ACPC 2019 in RUPC 2019 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2003')({
    contestId: 'AOJ-UAPC2003',
    expected: 'ACPC 2003',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2011 Summer')({
    contestId: 'AOJ-UAPC2011-summer',
    expected: 'ACPC 2011 Summer',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2012 Day1')({
    contestId: 'AOJ-UAPC2012-day1',
    expected: 'ACPC 2012 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, OUPC 2012 in RUPC 2012 Day2')({
    contestId: 'AOJ-OUPC2012-in-RUPC2012-day2',
    expected: 'OUPC 2012 in RUPC 2012 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, HUPC 2014 in RUPC 2014 Day3')({
    contestId: 'AOJ-HUPC2014-in-RUPC2014-day3',
    expected: 'HUPC 2014 in RUPC 2014 Day3',
  }),
  createTestCaseForContestNameLabel('AOJ, RUPC 2018 in RUPC 2018 Day1')({
    contestId: 'AOJ-RUPC2018-in-RUPC2018-day1',
    expected: 'RUPC 2018 in RUPC 2018 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, HUPC 2023 in OUPC 2023 Day2')({
    contestId: 'AOJ-HUPC2023-in-OUPC2023-day2',
    expected: 'HUPC 2023 in OUPC 2023 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2015 in ACPC 2015 Day2')({
    contestId: 'AOJ-UAPC2015-in-ACPC2015-day2',
    expected: 'ACPC 2015 in ACPC 2015 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2017 in ACPC 2017 Day2')({
    contestId: 'AOJ-UAPC2017-in-ACPC2017-day2',
    expected: 'ACPC 2017 in ACPC 2017 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, RUPC 2025 in ACPC 2025 Day1')({
    contestId: 'AOJ-RUPC2025-in-ACPC2025-day1',
    expected: 'RUPC 2025 in ACPC 2025 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, HUPC 2018 in ACPC 2018 Day3')({
    contestId: 'AOJ-HUPC2018-in-ACPC2018-day3',
    expected: 'HUPC 2018 in ACPC 2018 Day3',
  }),
  createTestCaseForContestNameLabel('AOJ, UAPC 2018 in RUPC 2018 Day2')({
    contestId: 'AOJ-UAPC2018-in-RUPC2018-day2',
    expected: 'ACPC 2018 in RUPC 2018 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, RUPC 2017 in ACPC 2017 Day1')({
    contestId: 'AOJ-RUPC2017-in-ACPC2017-day1',
    expected: 'RUPC 2017 in ACPC 2017 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, HUPC 2019 in HUPC 2019 Day2')({
    contestId: 'AOJ-HUPC2019-in-HUPC2019-day2',
    expected: 'HUPC 2019 in HUPC 2019 Day2',
  }),
  createTestCaseForContestNameLabel('AOJ, HUPC 2020 in HUPC 2020 Day3')({
    contestId: 'AOJ-HUPC2020-in-HUPC2020-day3',
    expected: 'HUPC 2020 in HUPC 2020 Day3',
  }),
  createTestCaseForContestNameLabel('AOJ, OUPC 2020')({
    contestId: 'AOJ-OUPC2020',
    expected: 'OUPC 2020',
  }),
  createTestCaseForContestNameLabel('AOJ, OUPC 2024 Day1')({
    contestId: 'AOJ-OUPC2024-day1',
    expected: 'OUPC 2024 Day1',
  }),
  createTestCaseForContestNameLabel('AOJ, UTPC 2010')({
    contestId: 'AOJ-UTPC2010',
    expected: 'UTPC 2010',
  }),
  createTestCaseForContestNameLabel('AOJ, KUPC 2011')({
    contestId: 'AOJ-KUPC2011',
    expected: 'KUPC 2011',
  }),
];
