import { expect, test } from '@playwright/test';

test('about page is expected to have an h1 tag', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'サービスの説明' })).toBeVisible();
});

test.describe('grade criteria', () => {
  test('is reachable from the home page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'グレード基準' }).click();

    await expect(page).toHaveURL('/about#grade-criteria');
    await expect(page.getByRole('heading', { name: 'グレード基準' })).toBeInViewport();
    await expect(page.getByRole('table', { name: 'Task grade guideline table' })).toBeVisible();
  });

  test('is reached from the former guideline page', async ({ page }) => {
    await page.goto('/problems/grade-guidelines');

    await expect(page).toHaveURL('/about#grade-criteria');
    await expect(page.getByRole('heading', { name: 'グレード基準' })).toBeInViewport();
  });
});
