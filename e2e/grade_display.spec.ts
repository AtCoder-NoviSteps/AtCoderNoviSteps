import { expect, test, type Page, type Route } from '@playwright/test';

import { loginAsUser } from './helpers/auth';

const OFFICIAL_GRADE = '運営グレード';
const VOTE_GRADE = '投票グレード';

async function selectGradeSource(page: Page, source: string) {
  const option = page.getByRole('radio', { name: source });
  await option.press('Space');
  await expect(option).toBeChecked();
}

async function mockVoteSubmission(page: Page, pathname: string) {
  await page.route('**/problems/getMyVote?*', (request) =>
    request.fulfill({ json: { grade: null } }),
  );
  await page.route(
    (url) => url.pathname === pathname && url.search === '?/voteAbsoluteGrade',
    (request) => request.fulfill({ json: { type: 'success', status: 200 } }),
  );
}

// The vote menu stays open after voting and covers the contest filter buttons.
async function closeVoteMenu(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: '詳細', exact: true })).toBeHidden();
}

test.describe('contest table grade display', () => {
  test('switches from an unconfirmed official grade to an available vote grade', async ({
    page,
  }) => {
    await page.goto('/problems');
    await page.getByRole('button', { name: 'Filter contests from ABC-Like' }).click();
    const cell = page.getByRole('cell').filter({
      has: page.getByRole('link', { name: 'Encounter and Farewell' }),
    });

    await expect(page.getByRole('radio', { name: OFFICIAL_GRADE })).toBeChecked();
    await expect(cell.getByRole('button', { name: /^運営グレード −/ })).toBeVisible();

    await selectGradeSource(page, VOTE_GRADE);
    await expect(cell.getByRole('button', { name: /^投票グレード 3D/ })).toBeVisible();
    await expect(cell.getByLabel('非公式グレード（投票に基づく）')).toHaveCount(0);
    await expect(page.getByText('ユーザ投票 ±0（ふつう）を表示')).toHaveCount(0);

    await selectGradeSource(page, OFFICIAL_GRADE);
    await expect(cell.getByRole('button', { name: /^運営グレード −/ })).toBeVisible();
  });
});

test.describe('workbook grade display', () => {
  test('shows a dash without a vote aggregate', async ({ page }) => {
    await loginAsUser(page);
    await page.goto('/workbooks/while-statement');
    const noAggregate = page.getByRole('row').filter({
      has: page.getByRole('link', { name: 'Long Loong' }),
    });
    const hasAggregate = page.getByRole('row').filter({
      has: page.getByRole('link', { name: 'たくさんのA足すB問題' }),
    });

    await expect(page.getByRole('columnheader', { name: OFFICIAL_GRADE })).toBeVisible();
    await expect(noAggregate.getByRole('button', { name: /^運営グレード 8Q/ })).toBeVisible();

    await selectGradeSource(page, VOTE_GRADE);
    await expect(page.getByRole('columnheader', { name: VOTE_GRADE })).toBeVisible();
    await expect(noAggregate.getByRole('button', { name: /^投票グレード −/ })).toBeVisible();
    await expect(hasAggregate.getByRole('button', { name: /^投票グレード 8Q/ })).toBeVisible();
    await expect(hasAggregate.getByText('±0')).toHaveCount(0);
  });
});

test('shares the selected source across pages and reloads', async ({ page }) => {
  await loginAsUser(page);
  await page.goto('/workbooks/while-statement');
  await selectGradeSource(page, VOTE_GRADE);

  await page.getByRole('link', { name: '一覧表', exact: true }).click();
  await expect(page).toHaveURL('/problems');
  const selectedVoteSource = page.getByRole('radio', { name: VOTE_GRADE });
  await expect(selectedVoteSource).toBeChecked();

  await page.reload();
  await expect(selectedVoteSource).toBeChecked();

  await selectGradeSource(page, OFFICIAL_GRADE);
  await page.goBack();
  await expect(page).toHaveURL('/workbooks/while-statement');
  await expect(page.getByRole('radio', { name: OFFICIAL_GRADE })).toBeChecked();
  await expect(page.getByRole('columnheader', { name: OFFICIAL_GRADE })).toBeVisible();
});

for (const { route, title, role, originalGrade } of [
  { route: '/problems', title: 'Welcome to AtCoder', role: 'cell', originalGrade: '−' },
  { route: '/workbooks/while-statement', title: 'Long Loong', role: 'row', originalGrade: '8Q' },
] as const) {
  test(`keeps voting available after switching grade source on ${route}`, async ({ page }) => {
    await loginAsUser(page);
    await mockVoteSubmission(page, route);
    await page.route('**/problems/getMedianVote?*', (request) =>
      request.fulfill({ json: { grade: 'Q5' } }),
    );
    await page.goto(route);
    const task = page.getByRole(role).filter({ has: page.getByRole('link', { name: title }) });

    await selectGradeSource(page, VOTE_GRADE);
    await task.getByRole('button', { name: /^投票グレード −/ }).click();
    await expect(page.getByRole('link', { name: '詳細', exact: true })).toBeVisible();
    const vote = page.waitForRequest(
      (request) => new URL(request.url()).search === '?/voteAbsoluteGrade',
    );
    await page.getByRole('button', { name: '6Q', exact: true }).click();
    expect((await vote).method()).toBe('POST');
    await expect(task.getByRole('button', { name: /^投票グレード 5Q/ })).toBeVisible();

    if (route === '/problems') {
      await closeVoteMenu(page);
      await page.getByRole('button', { name: 'Filter contests from ABC-Like' }).click();
      await expect(task).toHaveCount(0);
      await page.getByRole('button', { name: 'Filter AtCoder Beginners Selection' }).click();
      await expect(task.getByRole('button', { name: /^投票グレード 5Q/ })).toBeVisible();

      await page.getByRole('tab', { name: 'グレードの目安' }).click();
      await expect(task).toHaveCount(0);
      await page.getByRole('tab', { name: 'コンテスト別（アルファ版）' }).click();
      await expect(task.getByRole('button', { name: /^投票グレード 5Q/ })).toBeVisible();
    }

    await selectGradeSource(page, OFFICIAL_GRADE);
    await expect(
      task.getByRole('button', { name: new RegExp(`^運営グレード ${originalGrade}`) }),
    ).toBeVisible();
  });
}

test('keeps a vote grade that arrives after the contest view is switched away', async ({
  page,
}) => {
  await loginAsUser(page);
  await mockVoteSubmission(page, '/problems');
  const medianVote = Promise.withResolvers<Route>();
  await page.route('**/problems/getMedianVote?*', (request) => medianVote.resolve(request));
  await page.goto('/problems');
  const task = page.getByRole('cell').filter({
    has: page.getByRole('link', { name: 'Welcome to AtCoder' }),
  });

  await selectGradeSource(page, VOTE_GRADE);
  await task.getByRole('button', { name: /^投票グレード −/ }).click();
  await expect(page.getByRole('link', { name: '詳細', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '6Q', exact: true }).click();
  const pendingMedianVote = await medianVote.promise;

  await closeVoteMenu(page);
  await page.getByRole('button', { name: 'Filter contests from ABC-Like' }).click();
  await expect(task).toHaveCount(0);
  await pendingMedianVote.fulfill({ json: { grade: 'Q5' } });
  await page.getByRole('button', { name: 'Filter AtCoder Beginners Selection' }).click();

  await expect(task.getByRole('button', { name: /^投票グレード 5Q/ })).toBeVisible();
});
