import { expect, test, type Locator, type Page } from '@playwright/test';

import { loginAsUser } from './helpers/auth';

const CONTEST_URL = '/problems';
const DIFFICULTY_URL = '/problems/difficulty';
const TAGGED_DIFFICULTY_URL = `${DIFFICULTY_URL}?tagIds=1`;
const TAGGED_TASK_ID = 'abc323_d';
const SEARCH = '問題名・問題ID・出典で検索';
const CONTEST_FILTERS = 'コンテスト種別（複数選択可）';
const TABLE_CONTEST_FILTERS = 'コンテスト種別';

function gradeHeading(group: Locator) {
  return group.getByRole('heading', { level: 2 }).getByRole('button');
}

async function searchForTask(page: Page, taskId: string) {
  await page.getByRole('searchbox', { name: SEARCH }).fill(taskId);
  const group = page.getByRole('group', { name: /^難易度 / });
  await expect(group).toHaveCount(1);
  const heading = gradeHeading(group);
  if ((await heading.getAttribute('aria-expanded')) === 'false') {
    await heading.press('Enter');
  }
  return group;
}

async function getContestFilters(page: Page) {
  const filters = page.getByRole('group', { name: CONTEST_FILTERS });
  await expect(filters).toBeVisible();
  return filters;
}

async function returnToCategoryFromWorkbooks(page: Page) {
  await page.getByRole('link', { name: '問題集', exact: true }).click();
  await expect(page).toHaveURL(/\/workbooks(?:\?|$)/);
  await page.getByRole('link', { name: '一覧表', exact: true }).click();
  await expect(page).toHaveURL(CONTEST_URL);
  await page.getByRole('link', { name: 'グレード別', exact: true }).click();
}

// Custom properties keep their declared text, so resolve through `color` to match computed styles.
async function resolveThemeColor(page: Page, variable: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, variable);
}

test.describe('problem list links', () => {
  test('navigates directly to the difficulty table and back', async ({ page }) => {
    await page.goto(`${CONTEST_URL}?tagIds=sorting`);

    await page.getByRole('link', { name: 'グレード別' }).click();
    await expect(page).toHaveURL(`${DIFFICULTY_URL}?tagIds=sorting`);
    await expect(page.getByRole('link', { name: 'グレード別' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page.reload();
    await expect(page.getByRole('searchbox', { name: SEARCH })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(`${CONTEST_URL}?tagIds=sorting`);
    await expect(page.getByRole('link', { name: 'テーブル' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('contest filter visibility', () => {
  test('starts open and remembers the closed state of each list separately', async ({ page }) => {
    const tableFilters = page.locator('details').filter({ hasText: TABLE_CONTEST_FILTERS });
    const difficultyFilters = page.locator('details').filter({ hasText: CONTEST_FILTERS });

    // Check the open property: toBeHidden() also passes while the page content is absent.
    await page.goto(CONTEST_URL);
    await expect(tableFilters).toHaveJSProperty('open', true);
    await tableFilters.locator('summary').click();
    await expect(tableFilters).toHaveJSProperty('open', false);
    await page.reload();
    await expect(tableFilters).toHaveJSProperty('open', false);

    await page.getByRole('link', { name: 'グレード別' }).click();
    await expect(page).toHaveURL((url) => url.pathname === DIFFICULTY_URL);
    await expect(difficultyFilters).toHaveJSProperty('open', true);
    await difficultyFilters.locator('summary').click();
    await expect(difficultyFilters).toHaveJSProperty('open', false);
    await page.reload();
    await expect(difficultyFilters).toHaveJSProperty('open', false);

    await page.getByRole('link', { name: 'テーブル' }).click();
    await expect(page).toHaveURL(CONTEST_URL);
    await expect(tableFilters).toHaveJSProperty('open', false);
    await tableFilters.locator('summary').click();
    await expect(tableFilters).toHaveJSProperty('open', true);
    await page.reload();
    await expect(tableFilters).toHaveJSProperty('open', true);
  });
});

test.describe('category difficulty table', () => {
  test('selects the two latest ABC groups and lists unconfirmed tasks first by default', async ({
    page,
  }) => {
    await page.goto(DIFFICULTY_URL);

    const filters = await getContestFilters(page);
    await expect(filters.getByRole('button', { pressed: true })).toHaveText([
      'ABC 319 〜',
      'ABC 212 〜 318',
    ]);
    const groups = page.getByRole('group', { name: /^難易度 / });
    await expect(groups.nth(0)).toHaveAccessibleName('難易度 未確定');
  });

  test('restores contest selections after returning from workbooks', async ({ page }) => {
    // Workbooks require login; anonymous users are redirected to the login page.
    await loginAsUser(page);
    const difficultyUrl = `${DIFFICULTY_URL}?contestGroups=dps`;
    await page.goto(difficultyUrl);
    const initialFilters = await getContestFilters(page);
    await expect(initialFilters.getByRole('button', { pressed: true })).toHaveText('xDPC・x 24 題');

    await returnToCategoryFromWorkbooks(page);
    await expect(page).toHaveURL(difficultyUrl);
    const restoredFilters = await getContestFilters(page);
    const selectedButton = restoredFilters.getByRole('button', { pressed: true });
    await expect(selectedButton).toHaveText('xDPC・x 24 題');
    await selectedButton.click();
    await expect(page).toHaveURL(`${DIFFICULTY_URL}?contestGroups=`);

    await returnToCategoryFromWorkbooks(page);
    await expect(page).toHaveURL(`${DIFFICULTY_URL}?contestGroups=`);
    const clearedFilters = await getContestFilters(page);
    await expect(clearedFilters.getByRole('button', { pressed: true })).toHaveCount(0);
  });

  test('restores the latest explicit contest selection alongside other URL parameters', async ({
    page,
  }) => {
    await page.goto(`${DIFFICULTY_URL}?contestGroups=dps`);
    const initialFilters = await getContestFilters(page);
    await expect(initialFilters.getByRole('button', { pressed: true })).toHaveText('xDPC・x 24 題');

    await page.goto(`${DIFFICULTY_URL}?contestGroups=abs`);
    const explicitFilters = await getContestFilters(page);
    await expect(explicitFilters.getByRole('button', { pressed: true })).toHaveText('ABS');

    await page.goto(`${TAGGED_DIFFICULTY_URL}#problems`);
    await expect(page).toHaveURL(`${TAGGED_DIFFICULTY_URL}&contestGroups=abs#problems`);
    const restoredFilters = await getContestFilters(page);
    await expect(restoredFilters.getByRole('button', { pressed: true })).toHaveText('ABS');
  });

  test('restores contest selections from the URL and keeps other parameters', async ({ page }) => {
    const url = `${TAGGED_DIFFICULTY_URL}&contestGroups=`;
    await page.goto(`${url}dps#problems`);

    let filters = await getContestFilters(page);
    const selectedButton = filters.getByRole('button', { pressed: true });
    await expect(selectedButton).toHaveText('xDPC・x 24 題');
    await selectedButton.click();
    await expect(page).toHaveURL(`${url}#problems`);

    await page.reload();
    filters = await getContestFilters(page);
    await expect(filters.getByRole('button', { pressed: true })).toHaveCount(0);

    await filters.evaluate((fieldset) => {
      fieldset
        .querySelector<HTMLButtonElement>('[aria-label="Filter AtCoder Beginners Selection"]')
        ?.click();
      fieldset.querySelector<HTMLButtonElement>('[aria-label="xDPC and x 24 contests"]')?.click();
    });
    await expect(page).toHaveURL(`${url}abs%2Cdps#problems`);

    await page.reload();
    filters = await getContestFilters(page);
    await expect(filters.getByRole('button', { pressed: true })).toHaveText([
      'ABS',
      'xDPC・x 24 題',
    ]);
  });

  test('displays the same contest group labels as the contest table', async ({ page }) => {
    await page.goto(CONTEST_URL);
    const contestButtons = page.getByRole('button', {
      name: /^(Filter .+|xDPC and x 24 contests)$/,
    });
    const beginnersSelection = { name: 'Filter AtCoder Beginners Selection', exact: true };
    const contestButton = page.getByRole('button', beginnersSelection);
    await expect(contestButton).toHaveText('ABS');
    await contestButton.click();
    await expect(contestButton).toHaveAttribute('aria-pressed', 'true');
    const contestButtonClass = await contestButton.getAttribute('class');
    const contestLabels = (await contestButtons.allTextContents()).map((label) => label.trim());

    await page.getByRole('link', { name: 'グレード別' }).click();
    const filters = await getContestFilters(page);
    await expect(filters.getByRole('button')).toHaveText(contestLabels);
    const categoryButton = filters.getByRole('button', beginnersSelection);
    await categoryButton.click();
    await expect(categoryButton).toHaveAttribute('aria-pressed', 'true');
    await expect(categoryButton).toHaveAttribute('class', contestButtonClass ?? '');
  });

  test('paginates a grade at 50 rows and resets pagination on search', async ({ page }) => {
    await page.goto(DIFFICULTY_URL);
    const group = page.getByRole('group', { name: '難易度 未確定', exact: true });
    await expect(gradeHeading(group)).toHaveAttribute('aria-expanded', 'false');
    await gradeHeading(group).press('Enter');

    await expect(group.locator('tbody tr')).toHaveCount(50);
    const pagination = group.getByRole('navigation');
    await pagination.getByRole('button', { name: '次へ' }).click();
    await expect(pagination.locator('[aria-current="page"]')).toHaveText('2');
    await expect(group.locator('tbody tr')).not.toHaveCount(0);

    await page.getByRole('searchbox', { name: SEARCH }).fill('abc');
    await expect(pagination.locator('[aria-current="page"]')).toHaveText('1');
  });

  test('uses the original dark palette for table headers and unattempted rows', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(DIFFICULTY_URL);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);

    const group = await searchForTask(page, 'abc315_a');
    const row = group.getByRole('row', { name: /tcdr/ });
    await expect(row.getByRole('img', { name: '未挑戦' })).toBeVisible();
    await expect(group.getByRole('columnheader')).toHaveText([
      '回答',
      'Myグレード',
      '問題名',
      '出典',
    ]);
    await expect(group.getByRole('columnheader', { name: '回答' })).toHaveCSS(
      'color',
      await resolveThemeColor(page, '--color-gray-400'),
    );
    await expect(group.locator('thead')).toHaveCSS(
      'background-color',
      await resolveThemeColor(page, '--color-gray-700'),
    );
    await expect(row).toHaveCSS(
      'background-color',
      await resolveThemeColor(page, '--color-gray-800'),
    );
  });

  test('filters anonymous results by contest type and search', async ({ page }) => {
    await page.goto(DIFFICULTY_URL);

    await page.getByRole('searchbox', { name: SEARCH }).fill('dp_a');
    await expect(page.getByText('条件に一致する問題がありません。')).toBeVisible();

    const filters = await getContestFilters(page);
    await filters.getByRole('button', { name: 'xDPC and x 24 contests', exact: true }).click();
    const group = await searchForTask(page, 'dp_a');
    const row = group.getByRole('row', { name: /Frog 1/ });
    await expect(row).toBeVisible();
    await expect(row.getByRole('cell').nth(1)).toHaveText('−');
    await expect(row.getByRole('button', { name: /Myグレード/ })).not.toBeVisible();
  });

  test('hides editorial AC rows without changing group progress or tag filters', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await loginAsUser(page);
    await page.goto(TAGGED_DIFFICULTY_URL);
    const group = await searchForTask(page, TAGGED_TASK_ID);
    const row = group.getByRole('row', { name: /Merge Slimes/ });
    const previousStatus = (await row.getByRole('img').getAttribute('alt')) ?? '未挑戦';

    await row.getByRole('button', { name: /回答状況を変更/ }).click();
    const select = page.getByRole('combobox');
    await select.selectOption({ label: '解説AC' });
    await page.getByRole('button', { name: '回答を更新' }).click();
    await expect(row.getByRole('img')).toHaveAttribute('alt', '解説AC');
    await expect(page).toHaveURL(TAGGED_DIFFICULTY_URL);

    const hideAccepted = page.getByRole('checkbox', { name: 'AC・解説AC の問題を非表示' });
    await hideAccepted.check();
    await expect(row).toHaveCount(0);
    await expect(gradeHeading(group)).toContainText('1 / 1');
    await expect(group.getByText('条件に一致する問題がありません。')).toHaveCSS(
      'color',
      await resolveThemeColor(page, '--color-gray-300'),
    );

    await hideAccepted.uncheck();
    await row.getByRole('button', { name: /回答状況を変更/ }).click();
    await select.selectOption({ label: previousStatus });
    await page.getByRole('button', { name: '回答を更新' }).click();
    await expect(row.getByRole('img')).toHaveAttribute('alt', previousStatus);
    await expect(page).toHaveURL(TAGGED_DIFFICULTY_URL);
  });

  test('edits and cancels My grade without changing the group or tag filters', async ({ page }) => {
    await loginAsUser(page);
    await page.goto(TAGGED_DIFFICULTY_URL);
    const group = await searchForTask(page, TAGGED_TASK_ID);
    const row = group.getByRole('row', { name: /Merge Slimes/ });
    const myGrade = row.getByRole('button', { name: /Myグレードを変更/ });
    const dialog = page.getByRole('dialog', { name: 'Myグレードを変更' });

    await myGrade.press('Enter');
    await dialog.getByRole('button', { name: '3Q', exact: true }).click();
    await expect(myGrade).toHaveText('3Q');
    await expect(gradeHeading(group)).toContainText('2Q');
    await expect(page).toHaveURL(TAGGED_DIFFICULTY_URL);

    await page.reload();
    await searchForTask(page, TAGGED_TASK_ID);
    await expect(myGrade).toHaveText('3Q');

    await myGrade.click();
    await dialog.getByRole('button', { name: '投票を取り消す' }).click();
    await expect(myGrade).toHaveText('−');
    await expect(gradeHeading(group)).toContainText('2Q');
    await expect(page).toHaveURL(TAGGED_DIFFICULTY_URL);
  });

  test('opens the vote detail page from the My grade dialog', async ({ page }) => {
    await loginAsUser(page);
    await page.goto(DIFFICULTY_URL);
    const group = await searchForTask(page, TAGGED_TASK_ID);
    await group.getByRole('button', { name: /Myグレードを変更/ }).click();

    const dialog = page.getByRole('dialog', { name: 'Myグレードを変更' });
    await dialog.getByRole('link', { name: '詳細', exact: true }).click();

    await expect(page).toHaveURL(`/votes/${TAGGED_TASK_ID}`);
    await expect(page.getByRole('heading', { name: 'Merge Slimes' })).toBeVisible();
    await expect(dialog).toBeHidden();
  });
});
