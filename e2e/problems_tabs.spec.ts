import { expect, test, type Locator, type Page } from '@playwright/test';

import { loginAsUser } from './helpers/auth';

const CONTEST_URL = '/problems';
const DIFFICULTY_URL = '/problems/difficulty';
const SEARCH = '問題名・問題ID・出典で検索';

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

test.describe('problem list links', () => {
  test('navigates directly to the difficulty table and back', async ({ page }) => {
    await page.goto(`${CONTEST_URL}?tagIds=sorting`);

    await page.getByRole('link', { name: 'カテゴリ別' }).click();
    await expect(page).toHaveURL(`${DIFFICULTY_URL}?tagIds=sorting`);
    await expect(page.getByRole('link', { name: 'カテゴリ別' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await page.reload();
    await expect(page.getByRole('searchbox', { name: SEARCH })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(`${CONTEST_URL}?tagIds=sorting`);
    await expect(page.getByRole('link', { name: 'コンテスト別（アルファ版）' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('category difficulty table', () => {
  test('displays the same contest group labels as the contest table', async ({ page }) => {
    await page.goto(CONTEST_URL);
    const contestButtons = page.getByRole('button', {
      name: /^(Filter .+|xDPC and x 24 contests)$/,
    });
    await expect(
      page.getByRole('button', { name: 'Filter AtCoder Beginners Selection', exact: true }),
    ).toHaveText('ABS');
    const contestLabels = (await contestButtons.allTextContents()).map((label) => label.trim());

    await page.getByRole('link', { name: 'カテゴリ別' }).click();
    const categoryButtons = page
      .getByRole('group', { name: 'コンテスト種別（複数選択可）' })
      .getByRole('button');
    await expect(categoryButtons).toHaveText(['ALL', ...contestLabels]);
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
    const palette = await page.evaluate(() => {
      const theme = getComputedStyle(document.documentElement);
      return {
        heading: theme.getPropertyValue('--color-gray-400').trim(),
        headerBackground: theme.getPropertyValue('--color-gray-700').trim(),
        rowBackground: theme.getPropertyValue('--color-gray-800').trim(),
      };
    });
    await expect(group.getByRole('columnheader', { name: '回答' })).toHaveCSS(
      'color',
      palette.heading,
    );
    await expect(group.locator('thead')).toHaveCSS('background-color', palette.headerBackground);
    await expect(row).toHaveCSS('background-color', palette.rowBackground);
  });

  test('filters anonymous results by contest type and search', async ({ page }) => {
    await page.goto(DIFFICULTY_URL);

    await page.getByRole('searchbox', { name: SEARCH }).fill('dp_a');
    await expect(page.getByText('条件に一致する問題がありません。')).toBeVisible();

    await page.getByRole('button', { name: 'xDPC・x 24 題', exact: true }).click();
    const group = await searchForTask(page, 'dp_a');
    const row = group.getByRole('row', { name: /Frog 1/ });
    await expect(row).toBeVisible();
    await expect(row.getByRole('cell').nth(1)).toHaveText('−');
    await expect(row.getByRole('button', { name: /Myグレード/ })).not.toBeVisible();
  });

  test('hides AC rows without changing group progress', async ({ page }) => {
    await loginAsUser(page);
    await page.goto(DIFFICULTY_URL);
    const group = await searchForTask(page, 'abc315_a');
    const row = group.getByRole('row', { name: /tcdr/ });
    const previousStatus = (await row.getByRole('img').getAttribute('alt')) ?? '未挑戦';

    await row.getByRole('button', { name: /回答状況を変更/ }).click();
    const select = page.getByRole('combobox');
    await select.selectOption({ label: 'AC' });
    await page.getByRole('button', { name: '回答を更新' }).click();
    await expect(row.getByRole('img')).toHaveAttribute('alt', 'AC');

    const hideAccepted = page.getByRole('checkbox', { name: 'AC の問題を非表示' });
    await hideAccepted.check();
    await expect(row).toHaveCount(0);
    await expect(gradeHeading(group)).toContainText('1 / 1');

    await hideAccepted.uncheck();
    await row.getByRole('button', { name: /回答状況を変更/ }).click();
    await select.selectOption({ label: previousStatus });
    await page.getByRole('button', { name: '回答を更新' }).click();
    await expect(row.getByRole('img')).toHaveAttribute('alt', previousStatus);
  });

  test('edits and cancels My grade without changing the official grouping', async ({ page }) => {
    await loginAsUser(page);
    await page.goto(DIFFICULTY_URL);
    const group = await searchForTask(page, 'abc184_a');
    const row = group.getByRole('row', { name: /Determinant/ });
    const myGrade = row.getByRole('button', { name: /Myグレードを変更/ });
    const dialog = page.getByRole('dialog', { name: 'Myグレードを変更' });

    await myGrade.press('Enter');
    await dialog.getByRole('button', { name: '8Q', exact: true }).click();
    await expect(myGrade).toHaveText('8Q');
    await expect(gradeHeading(group)).toContainText('9Q');

    await page.reload();
    await searchForTask(page, 'abc184_a');
    await expect(myGrade).toHaveText('8Q');

    await myGrade.click();
    await dialog.getByRole('button', { name: '投票を取り消す' }).click();
    await expect(myGrade).toHaveText('−');
    await expect(gradeHeading(group)).toContainText('9Q');
  });
});
