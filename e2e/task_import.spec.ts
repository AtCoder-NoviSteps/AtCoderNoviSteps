import { expect, test, type Page } from '@playwright/test';

import { expectCurrentPage, getPageButton } from './helpers/admin_pagination';
import { loginAsAdmin } from './helpers/auth';

const TIMEOUT = 60 * 1000;
const TASK_IMPORT_URL = '/tasks';

function buildImportContest(contestId: string, title: string) {
  return {
    id: contestId,
    start_epoch_second: 1381579200,
    duration_second: 2 * 60 * 60,
    title,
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
}

// 21 ABC contests still span two 20-row pages after an 'abc' search drops the ARC contest.
const importContests = [
  ...Array.from({ length: 21 }, (_, index) => {
    const round = String(index + 1).padStart(3, '0');

    return buildImportContest(`abc${round}`, `AtCoder Beginner Contest ${round}`);
  }),
  buildImportContest('arc001', 'AtCoder Regular Contest 001'),
];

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
      // A click before hydration submits the form natively and navigates to the stubbed JSON.
      await page.goto(TASK_IMPORT_URL, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: '問題を取得' }).click();
      const rows = page.locator('tbody tr');

      await expect(rows).toHaveCount(20, { timeout: TIMEOUT });
      await expectCurrentPage(page, 1);

      await getPageButton(page, 2).click();
      await expectCurrentPage(page, 2);
      await expect(rows).toHaveText([
        /AtCoder Beginner Contest 021/,
        /AtCoder Regular Contest 001/,
      ]);

      // 'abc' still leaves two pages, so only the reset (not clamping) brings back page 1.
      await page.getByPlaceholder('コンテストID・コンテスト名・問題名で検索').fill('abc');
      await expect(getPageButton(page, 2)).toBeVisible();
      await expectCurrentPage(page, 1);
      await expect(rows).toHaveCount(20);

      await getPageButton(page, 2).click();
      await expect(rows).toHaveText([/AtCoder Beginner Contest 021/]);
    });
  });
});
