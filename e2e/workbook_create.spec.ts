import { test, expect } from '@playwright/test';

import { loginAsAdmin } from './helpers/auth';

const TIMEOUT = 60 * 1000;
const WORKBOOK_CREATE_URL = '/workbooks/create';
const ADMIN_USER_ID = '1'; // From prisma/users.ts seed data

test.describe('workbook create form (admin)', () => {
  test('pre-fills the admin as author of an official curriculum workbook', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto(WORKBOOK_CREATE_URL);

    // Hidden inputs have no label, so select them by name.
    await expect(page.locator('input[name="userId"]')).toHaveValue(ADMIN_USER_ID, {
      timeout: TIMEOUT,
    });
    await expect(page.locator('input[name="isOfficial"]')).toHaveValue('true');
    await expect(page.getByLabel('問題集の種類')).toHaveValue('CURRICULUM');
  });

  test('submits with the button but not with Enter', async ({ page }) => {
    const submittedTitles: (string | null)[] = [];

    await loginAsAdmin(page);
    // Stubbed so no workbook is created
    await page.route(
      (url) => url.pathname === WORKBOOK_CREATE_URL,
      async (route) => {
        if (route.request().method() !== 'POST') {
          await route.fallback();
          return;
        }

        submittedTitles.push(await page.locator('input[name="title"]').inputValue());
        await route.fulfill({ json: { type: 'redirect', status: 303, location: '/workbooks' } });
      },
    );
    await page.goto(WORKBOOK_CREATE_URL, { waitUntil: 'networkidle' });

    // A task is required, so add it first: otherwise validation could hide a submission by Enter
    const searchBox = page.getByPlaceholder('問題名かURLを入力してください。');
    await searchBox.fill('Welcome to AtCoder');
    await searchBox.press('ArrowDown');
    await searchBox.press('Enter');
    await expect(
      page.getByRole('table', { name: 'Workbook tasks' }).locator('tbody tr'),
    ).toHaveCount(1);

    const title = page.locator('input[name="title"]');
    await title.fill('Title before Enter');
    await title.press('Enter');
    await title.fill('Title before click');
    await page.getByRole('button', { name: '作成', exact: true }).click();

    await expect(page).toHaveURL('/workbooks', { timeout: TIMEOUT });
    expect(submittedTitles).toEqual(['Title before click']);
  });
});
