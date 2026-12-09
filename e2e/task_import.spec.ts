import { expect, test, type Page } from '@playwright/test';

import { expectCurrentPage, goToPage } from './helpers/admin_pagination';
import { loginAsAdmin } from './helpers/auth';

const TIMEOUT = 60 * 1000;
const TASK_IMPORT_URL = '/tasks';

// One more contest than the 20-row page size, so page 2 holds only the last one.
const importContests = Array.from({ length: 21 }, (_, index) => {
  const round = String(index + 1).padStart(3, '0');
  const contestId = `abc${round}`;

  return {
    id: contestId,
    start_epoch_second: 1381579200 + index * 7 * 24 * 60 * 60,
    duration_second: 2 * 60 * 60,
    title: `AtCoder Beginner Contest ${round}`,
    tasks: [
      {
        id: `${contestId}_1`,
        contest_id: contestId,
        problem_index: 'A',
        task_id: `${contestId}_1`,
        title: 'A',
      },
    ],
  };
});

// SvelteKit decodes action data with devalue: a flat array whose containers refer to children by index.
function serializeActionData(value: unknown): string {
  const values: unknown[] = [];

  const flatten = (item: unknown): number => {
    const index = values.push(null) - 1;

    if (Array.isArray(item)) {
      values[index] = item.map(flatten);
    } else if (item !== null && typeof item === 'object') {
      values[index] = Object.fromEntries(
        Object.entries(item).map(([key, child]) => [key, flatten(child)]),
      );
    } else {
      values[index] = item;
    }

    return index;
  };

  flatten(value);

  return JSON.stringify(values);
}

// The real action fetches every contest from external APIs, which e2e must not call.
async function mockFetchAction(page: Page) {
  await page.route(
    (url) => url.pathname === TASK_IMPORT_URL && url.search === '?/fetch',
    (route) =>
      route.fulfill({
        json: { type: 'success', status: 200, data: serializeActionData({ importContests }) },
      }),
  );
}

test.describe('task import page (/tasks)', () => {
  test.describe('admin user', () => {
    test.beforeEach(async ({ page }) => {
      await loginAsAdmin(page);
      await mockFetchAction(page);
    });

    test('paginates fetched contests at 20 rows and returns to page 1 on search', async ({
      page,
    }) => {
      await page.goto(TASK_IMPORT_URL);
      await page.getByRole('button', { name: '問題を取得' }).click();
      const rows = page.locator('tbody tr');

      await expect(rows).toHaveCount(20, { timeout: TIMEOUT });
      await expectCurrentPage(page, 1);

      await goToPage(page, 2);
      await expectCurrentPage(page, 2);
      await expect(rows).toHaveText([/AtCoder Beginner Contest 021/]);

      // 'abc' still matches every contest, so only the reset (not clamping) brings back page 1.
      await page.getByPlaceholder('コンテストID・コンテスト名・問題名で検索').fill('abc');
      await expectCurrentPage(page, 1);
      await expect(rows).toHaveCount(20);
    });
  });
});
