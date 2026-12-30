import { test, expect } from '@playwright/test';

import { expectCurrentPage, getPageButton } from './helpers/admin_pagination';
import { loginAsAdmin, loginAsUser } from './helpers/auth';

const TIMEOUT = 60 * 1000;
const TASKS_GRADE_URL = '/tasks/grade';
const KNOWN_VOTE_DETAIL_URL = '/votes/abc422_a'; // From prisma/tasks.ts seed data
const UNCONFIRMED_TASK_ID = 'abc301_h'; // PENDING task without votes in prisma/tasks.ts

test('former votes list redirects to the difficulty table', async ({ page }) => {
  await page.goto('/votes');
  await expect(page).toHaveURL((url) => url.pathname === '/problems/difficulty');
  await expect(page.getByRole('link', { name: 'グレード別' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

// ---------------------------------------------------------------------------
// Vote detail page (/votes/[slug])
// ---------------------------------------------------------------------------

test.describe('vote detail page (/votes/[slug])', () => {
  test.describe('unauthenticated user', () => {
    test('shows the task with its source and without redirect', async ({ page }) => {
      await page.goto(KNOWN_VOTE_DETAIL_URL);
      await expect(page).toHaveURL(KNOWN_VOTE_DETAIL_URL);
      await expect(page.getByRole('heading', { name: 'Stage Clear', exact: true })).toBeVisible();
      await expect(page.getByText('ABC 422 - A', { exact: true })).toBeVisible();
    });

    test('sees login prompt instead of vote buttons', async ({ page }) => {
      await page.goto(KNOWN_VOTE_DETAIL_URL);

      const content = page.locator('.container');

      await expect(content.getByText('投票するにはログインが必要です')).toBeVisible({
        timeout: TIMEOUT,
      });
      await expect(content.getByRole('link', { name: 'ログイン' })).toBeVisible({
        timeout: TIMEOUT,
      });
      await expect(content.getByRole('link', { name: 'アカウント作成' })).toBeVisible({
        timeout: TIMEOUT,
      });
    });

    test('does not see vote grade buttons', async ({ page }) => {
      await page.goto(KNOWN_VOTE_DETAIL_URL);
      // Grade buttons are only rendered inside the vote form (not shown when logged out)
      await expect(page.locator('form[action="?/voteAbsoluteGrade"]')).not.toBeAttached();
    });
  });

  test.describe('logged-in user', () => {
    test.beforeEach(async ({ page }) => {
      await loginAsUser(page);
    });

    test('can view the task detail page', async ({ page }) => {
      await page.goto(KNOWN_VOTE_DETAIL_URL);
      await expect(page).toHaveURL(/\/votes\/.+/, { timeout: TIMEOUT });
    });

    test('sees vote grade buttons', async ({ page }) => {
      await page.goto(KNOWN_VOTE_DETAIL_URL);

      // Skip if the test user is not AtCoder-verified.
      // Wait for either the vote form or the unverified message to appear before deciding.
      const voteForm = page.locator('form[action="?/voteAbsoluteGrade"]');
      const unverifiedMessage = page.getByText('AtCoderアカウントの認証が必要です');
      await expect(voteForm.or(unverifiedMessage)).toBeVisible({ timeout: TIMEOUT });
      const isUnverified = await unverifiedMessage.isVisible();
      test.skip(isUnverified, 'test user is not AtCoder-verified');

      // Explicit check: voteForm is already guaranteed visible by the or() wait above,
      // but this documents the expected state for verified users.
      await expect(voteForm).toBeVisible({
        timeout: TIMEOUT,
      });
      // The grade buttons should include Q11 (11Q)
      await expect(page.getByRole('button', { name: '11Q' })).toBeVisible({ timeout: TIMEOUT });
    });

    test('does not see login prompt', async ({ page }) => {
      await page.goto(KNOWN_VOTE_DETAIL_URL);
      await expect(page.getByText('投票するにはログインが必要です')).not.toBeVisible();
    });

    test.describe('provisional grade', () => {
      test.afterEach(async ({ page }) => {
        // The detail page has no cancel action, so remove the vote through the difficulty table.
        const status = await page.evaluate(async (taskId) => {
          const response = await fetch('/problems/difficulty?/removeVoteGrade', {
            method: 'POST',
            headers: { 'x-sveltekit-action': 'true' },
            body: new URLSearchParams({ taskId }),
          });
          return response.status;
        }, UNCONFIRMED_TASK_ID);
        expect(status).toBe(200);
      });

      test('icon opens its tooltip on keyboard focus after voting', async ({ page }) => {
        await page.goto(`/votes/${UNCONFIRMED_TASK_ID}`);
        // A leftover vote would show the icon even if this vote failed.
        await expect(page.getByText('投票後に集計結果を確認できます')).toBeVisible();
        await page.getByRole('button', { name: '3D', exact: true }).click();

        const icon = page.getByRole('img', { name: '暫定グレード' });
        const tooltip = page.getByRole('tooltip');
        await expect(icon).toBeVisible();
        await expect(tooltip).toBeHidden();

        // The markup has no tabindex; flowbite-svelte's Tooltip adds it to the trigger at runtime.
        await expect(icon).toHaveAttribute('tabindex', '0');
        await icon.focus();
        await expect(icon).toBeFocused();
        await expect(tooltip).toContainText('暫定グレード');
      });
    });
  });
});

// ---------------------------------------------------------------------------
// Grade management page (/tasks/grade) — admin only
// ---------------------------------------------------------------------------

test.describe('grade management page (/tasks/grade)', () => {
  test('unauthenticated user is redirected to /login', async ({ page }) => {
    await page.goto(TASKS_GRADE_URL);
    await expect(page).toHaveURL(/\/login/, { timeout: TIMEOUT });
  });

  test('non-admin user is redirected to /', async ({ page }) => {
    await loginAsUser(page);
    await page.goto(TASKS_GRADE_URL);
    await expect(page).toHaveURL('/', { timeout: TIMEOUT });
  });

  test.describe('admin user', () => {
    test.beforeEach(async ({ page }) => {
      await loginAsAdmin(page);
    });

    test('can access the page', async ({ page }) => {
      await page.goto(TASKS_GRADE_URL);
      await expect(page).toHaveURL(TASKS_GRADE_URL, { timeout: TIMEOUT });
      await expect(page.getByRole('heading', { name: 'グレード管理' })).toBeVisible({
        timeout: TIMEOUT,
      });
    });

    test('shows search input and table with expected columns', async ({ page }) => {
      await page.goto(TASKS_GRADE_URL);
      await expect(page.getByPlaceholder('問題名・問題ID・出典で検索')).toBeVisible({
        timeout: TIMEOUT,
      });
      await expect(page.getByRole('columnheader', { name: '問題名' })).toBeVisible({
        timeout: TIMEOUT,
      });
      await expect(page.getByRole('columnheader', { name: 'グレード（admin）' })).toBeVisible({
        timeout: TIMEOUT,
      });
      await expect(page.getByRole('columnheader', { name: 'グレード（ユーザ投票）' })).toBeVisible({
        timeout: TIMEOUT,
      });
    });

    test('paginates search results at 50 rows and returns to page 1 on a new search', async ({
      page,
    }) => {
      await page.goto(TASKS_GRADE_URL);
      const search = page.getByPlaceholder('問題名・問題ID・出典で検索');
      const rows = page.locator('tbody tr');

      await search.fill('abc');
      await expect(rows).toHaveCount(50, { timeout: TIMEOUT });
      await expectCurrentPage(page, 1);
      const firstPageRows = await rows.allInnerTexts();

      await getPageButton(page, 2).click();
      await expectCurrentPage(page, 2);
      await expect(rows).not.toHaveCount(0);
      await expect(rows).not.toHaveText(firstPageRows);

      // 'ab' still spans several pages, so only the reset (not clamping) brings back page 1.
      await search.fill('ab');
      await expect(getPageButton(page, 2)).toBeVisible();
      await expectCurrentPage(page, 1);
    });
  });
});
