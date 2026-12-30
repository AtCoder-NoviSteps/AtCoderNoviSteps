import { test, expect, type Page } from '@playwright/test';

import { loginAsAdmin } from './helpers/auth';

import { TaskGrade } from '../src/lib/types/task';
import { SolutionCategory } from '../src/features/workbooks/types/workbook_placement';

import { BAD_REQUEST, OK } from '../src/lib/constants/http-response-status-codes';

const TIMEOUT = 60 * 1000;
const ORDER_URL = '/workbooks/order';

test.describe('access control', () => {
  test('unauthenticated user is redirected to /login', async ({ page }) => {
    await page.goto(ORDER_URL);
    await expect(page).toHaveURL(/\/login/, { timeout: TIMEOUT });
  });
});

test.describe('workbook order page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test('reordering within the same column persists after reload', async ({ page }) => {
    await page.goto(`${ORDER_URL}?tab=solution&categories=${SolutionCategory.PENDING}`);
    await expect(page.getByRole('heading', { name: '未分類' })).toBeVisible({ timeout: TIMEOUT });

    const cards = await getCardsInColumn(page, SolutionCategory.PENDING);

    if (cards.length < 2) {
      test.skip();
      return;
    }

    const [first, second] = cards;

    // Swap the first two cards via API
    await postUpdates(page, [
      {
        id: first.placementId,
        priority: 2,
        solutionCategory: SolutionCategory.PENDING,
        taskGrade: null,
      },
      {
        id: second.placementId,
        priority: 1,
        solutionCategory: SolutionCategory.PENDING,
        taskGrade: null,
      },
    ]);

    try {
      await page.reload();
      await expect(page.getByRole('heading', { name: '未分類' })).toBeVisible({ timeout: TIMEOUT });

      const reloaded = await getCardsInColumn(page, SolutionCategory.PENDING);
      expect(reloaded[0].placementId).toBe(second.placementId);
      expect(reloaded[1].placementId).toBe(first.placementId);
    } finally {
      // Restore
      await postUpdates(page, [
        {
          id: first.placementId,
          priority: 1,
          solutionCategory: SolutionCategory.PENDING,
          taskGrade: null,
        },
        {
          id: second.placementId,
          priority: 2,
          solutionCategory: SolutionCategory.PENDING,
          taskGrade: null,
        },
      ]);
    }
  });

  test('moving a card to a different column persists after reload', async ({ page }) => {
    await page.goto(
      `${ORDER_URL}?tab=solution&categories=${SolutionCategory.PENDING},${SolutionCategory.GRAPH}`,
    );
    await expect(page.getByRole('heading', { name: '未分類' })).toBeVisible({ timeout: TIMEOUT });

    const pendingCards = await getCardsInColumn(page, SolutionCategory.PENDING);

    if (pendingCards.length === 0) {
      test.skip();
      return;
    }

    const pendingCard = pendingCards[0];

    // Move card to GRAPH via API
    await postUpdates(page, [
      {
        id: pendingCard.placementId,
        priority: 1,
        solutionCategory: SolutionCategory.GRAPH,
        taskGrade: null,
      },
    ]);

    try {
      await page.reload();
      await expect(page.getByRole('heading', { name: 'グラフ' })).toBeVisible({ timeout: TIMEOUT });

      const graphCards = await getCardsInColumn(page, SolutionCategory.GRAPH);
      expect(graphCards.some((card) => card.placementId === pendingCard.placementId)).toBe(true);
    } finally {
      // Restore to original PENDING column
      await postUpdates(page, [
        {
          id: pendingCard.placementId,
          priority: 1,
          solutionCategory: SolutionCategory.PENDING,
          taskGrade: null,
        },
      ]);
    }
  });

  test('dragging a card to another column saves the new category', async ({ page }) => {
    const savedBodies: { updates: { id: number; solutionCategory: string }[] }[] = [];

    // Stubbed so the drag leaves the local DB unchanged
    await page.route(
      (url) => url.pathname === ORDER_URL,
      async (route) => {
        if (route.request().method() !== 'POST') {
          await route.fallback();
          return;
        }

        savedBodies.push(route.request().postDataJSON());
        await route.fulfill({ json: { success: true } });
      },
    );
    // Dragging works only after hydration
    await page.goto(
      `${ORDER_URL}?tab=solution&categories=${SolutionCategory.PENDING},${SolutionCategory.GRAPH}`,
      { waitUntil: 'networkidle' },
    );

    const pendingColumn = page.getByTestId(`column-${SolutionCategory.PENDING}`);
    // Fails instead of skipping, so a card that stops rendering is reported
    await expect(pendingColumn.locator('[data-placement-id]')).not.toHaveCount(0);

    const [pendingCard] = await getCardsInColumn(page, SolutionCategory.PENDING);
    const cardSelector = `[data-placement-id="${pendingCard.placementId}"]`;
    const graphColumn = page.getByTestId(`column-${SolutionCategory.GRAPH}`);

    // Grab the top edge: the link in the middle of the card starts a native link drag instead
    await pendingColumn.locator(cardSelector).hover({ position: { x: 100, y: 6 } });
    await page.mouse.down();
    // dnd-kit starts a drag only after several pointer moves, which hover() alone does not send
    await graphColumn.hover({ force: true, steps: 20 });
    // During the drag dnd-kit adds a placeholder with the same id, so do not expect one element
    await expect(graphColumn.locator(cardSelector)).not.toHaveCount(0);
    await page.mouse.up();

    await expect.poll(() => savedBodies.length).toBe(1);
    expect(savedBodies[0].updates).toContainEqual(
      expect.objectContaining({
        id: pendingCard.placementId,
        solutionCategory: SolutionCategory.GRAPH,
      }),
    );
    await expect(graphColumn.locator(cardSelector)).toHaveCount(1);
  });

  test('reordering in curriculum tab persists after reload', async ({ page }) => {
    await page.goto(`${ORDER_URL}?tab=curriculum&grades=${TaskGrade.Q10},${TaskGrade.Q9}`);
    await expect(page.getByRole('heading', { name: '10Q' })).toBeVisible({ timeout: TIMEOUT });

    const cards = await getCardsInColumn(page, TaskGrade.Q10);

    if (cards.length < 2) {
      test.skip();
      return;
    }

    const [first, second] = cards;

    // Swap via API
    await postUpdates(page, [
      { id: first.placementId, priority: 2, solutionCategory: null, taskGrade: TaskGrade.Q10 },
      { id: second.placementId, priority: 1, solutionCategory: null, taskGrade: TaskGrade.Q10 },
    ]);

    try {
      await page.reload();
      await expect(page.getByRole('heading', { name: '10Q' })).toBeVisible({ timeout: TIMEOUT });

      const reloaded = await getCardsInColumn(page, TaskGrade.Q10);
      expect(reloaded[0].placementId).toBe(second.placementId);
      expect(reloaded[1].placementId).toBe(first.placementId);
    } finally {
      // Restore
      await postUpdates(page, [
        { id: first.placementId, priority: 1, solutionCategory: null, taskGrade: TaskGrade.Q10 },
        { id: second.placementId, priority: 2, solutionCategory: null, taskGrade: TaskGrade.Q10 },
      ]);
    }
  });

  test('switching from solution to curriculum tab removes categories from URL', async ({
    page,
  }) => {
    await page.goto(
      `${ORDER_URL}?tab=solution&categories=${SolutionCategory.PENDING},${SolutionCategory.GRAPH}&grades=${TaskGrade.Q10},${TaskGrade.Q9}`,
    );
    await expect(page.getByRole('heading', { name: '未分類' })).toBeVisible({ timeout: TIMEOUT });

    await page.getByRole('tab', { name: 'カリキュラム' }).click();

    const url = new URL(page.url());
    expect(url.searchParams.has('categories')).toBe(false);
    expect(url.searchParams.get('tab')).toBe('curriculum');
  });

  test('switching from curriculum to solution tab removes grades from URL', async ({ page }) => {
    await page.goto(
      `${ORDER_URL}?tab=curriculum&categories=${SolutionCategory.PENDING},${SolutionCategory.GRAPH}&grades=${TaskGrade.Q10},${TaskGrade.Q9}`,
    );
    await expect(page.getByRole('heading', { name: '10Q' })).toBeVisible({ timeout: TIMEOUT });

    await page.getByRole('tab', { name: '解法別' }).click();

    const url = new URL(page.url());
    expect(url.searchParams.has('grades')).toBe(false);
    expect(url.searchParams.get('tab')).toBe('solution');
  });

  test('renders solution tab with PENDING and GRAPH columns by default when accessing without query string', async ({
    page,
  }) => {
    await page.goto(ORDER_URL);
    // Default state: solution tab active, PENDING (未分類) and GRAPH (グラフ) columns visible
    await expect(page.getByRole('heading', { name: '未分類' })).toBeVisible({ timeout: TIMEOUT });
    await expect(page.getByRole('heading', { name: 'グラフ' })).toBeVisible({ timeout: TIMEOUT });
  });

  test('clicking a category button toggles the column and updates URL', async ({ page }) => {
    // Start with two selectable columns (GRAPH + DATA_STRUCTURE) so minRequired=1 allows deselection
    await page.goto(
      `${ORDER_URL}?tab=solution&categories=${SolutionCategory.PENDING},${SolutionCategory.GRAPH},${SolutionCategory.DATA_STRUCTURE}`,
    );
    await expect(page.getByRole('heading', { name: 'グラフ' })).toBeVisible({ timeout: TIMEOUT });
    await expect(page.getByRole('heading', { name: 'データ構造' })).toBeVisible({
      timeout: TIMEOUT,
    });

    // Deselect DATA_STRUCTURE — GRAPH remains so minRequired is satisfied
    await page.getByRole('button', { name: 'データ構造' }).click();

    // データ構造 column should disappear
    await expect(page.getByRole('heading', { name: 'データ構造' })).not.toBeVisible();

    // URL should reflect the new selection
    const url = new URL(page.url());
    const categories = url.searchParams.get('categories') ?? '';
    expect(categories.split(',')).not.toContain(SolutionCategory.DATA_STRUCTURE);
    expect(categories.split(',')).toContain(SolutionCategory.GRAPH);
  });

  test('replaces filter URL without reloading data or adding history', async ({ page }) => {
    await page.goto(
      `${ORDER_URL}?tab=solution&categories=${SolutionCategory.PENDING},${SolutionCategory.GRAPH},${SolutionCategory.DATA_STRUCTURE}`,
    );
    await expect(page.getByRole('heading', { name: 'データ構造' })).toBeVisible({
      timeout: TIMEOUT,
    });

    const historyLength = await page.evaluate(() => history.length);
    const graphCards = await getCardsInColumn(page, SolutionCategory.GRAPH);
    // Unsaved drag results live only in the board's local state, so a data reload would discard them
    const dataRequests: string[] = [];

    page.on('request', (request) => {
      if (request.url().includes('__data.json')) {
        dataRequests.push(request.url());
      }
    });

    await page.getByRole('button', { name: 'データ構造' }).click();
    await expect(page.getByRole('heading', { name: 'データ構造' })).not.toBeVisible();
    await expect(page).not.toHaveURL(new RegExp(SolutionCategory.DATA_STRUCTURE));
    await expect(page).toHaveURL(new RegExp(`categories=[^&]*${SolutionCategory.GRAPH}`));

    expect(await page.evaluate(() => history.length)).toBe(historyLength);
    expect(dataRequests).toEqual([]);
    expect(await getCardsInColumn(page, SolutionCategory.GRAPH)).toEqual(graphCards);
  });
});

test.describe('API error handling', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto(ORDER_URL);
    await expect(page.getByRole('heading', { name: '未分類' })).toBeVisible({ timeout: TIMEOUT });
  });

  test('non-existent placement id returns 400', async ({ page }) => {
    const status = await postRaw(page, {
      updates: [
        { id: 999999999, priority: 1, solutionCategory: SolutionCategory.PENDING, taskGrade: null },
      ],
    });
    expect(status).toBe(BAD_REQUEST);
  });

  test('invalid request body (missing required fields) returns 400', async ({ page }) => {
    const status = await postRaw(page, { updates: [{ id: 1 }] });
    expect(status).toBe(BAD_REQUEST);
  });

  test('invalid request body (wrong type for updates) returns 400', async ({ page }) => {
    const status = await postRaw(page, { updates: 'not-an-array' });
    expect(status).toBe(BAD_REQUEST);
  });

  test('CURRICULUM↔SOLUTION cross-type move returns 400', async ({ page }) => {
    // Find a CURRICULUM placement from the board
    await page.goto(`${ORDER_URL}?tab=curriculum&grades=${TaskGrade.Q10}`);
    await expect(page.getByRole('heading', { name: '10Q' })).toBeVisible({ timeout: TIMEOUT });

    const cards = await getCardsInColumn(page, TaskGrade.Q10);

    if (cards.length === 0) {
      test.skip();
      return;
    }

    // Attempt to set solutionCategory on a CURRICULUM placement → should be rejected
    const status = await postRaw(page, {
      updates: [
        {
          id: cards[0].placementId,
          priority: 1,
          solutionCategory: SolutionCategory.PENDING,
          taskGrade: null,
        },
      ],
    });
    expect(status).toBe(BAD_REQUEST);
  });
});

// Helper functions
async function getCardsInColumn(
  page: Page,
  columnId: string,
): Promise<{ title: string; placementId: number }[]> {
  const cards = page.locator(`[data-testid="column-${columnId}"] [data-placement-id]`);
  const count = await cards.count();
  const result: { title: string; placementId: number }[] = [];

  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const title = (await card.textContent()) ?? '';
    const id = await card.getAttribute('data-placement-id');
    result.push({ title: title.trim(), placementId: Number(id) });
  }

  return result;
}

async function postUpdates(
  page: Page,
  updates: {
    id: number;
    priority: number;
    solutionCategory: SolutionCategory | null;
    taskGrade: TaskGrade | null;
  }[],
): Promise<void> {
  const status = await page.evaluate(
    async ({ url, body }) => {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return res.status;
    },
    { url: ORDER_URL, body: { updates } },
  );
  expect(status).toBe(OK);
}

async function postRaw(page: Page, body: unknown): Promise<number> {
  return page.evaluate(
    async ({ url, body }) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      return response.status;
    },
    { url: ORDER_URL, body },
  );
}
