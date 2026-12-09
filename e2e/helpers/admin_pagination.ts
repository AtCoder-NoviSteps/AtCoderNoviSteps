import { expect, type Page } from '@playwright/test';

const PAGINATION_NAMES = ['ページ切り替え（表の上）', 'ページ切り替え（表の下）'];

/** Asserts that the pagination navs above and below the table both mark `pageNumber` as current. */
export async function expectCurrentPage(page: Page, pageNumber: number): Promise<void> {
  for (const name of PAGINATION_NAMES) {
    await expect(
      page.getByRole('navigation', { name }).locator('[aria-current="page"]'),
    ).toHaveText(String(pageNumber));
  }
}

/** Moves to `pageNumber` with the pagination nav below the table. */
export async function goToPage(page: Page, pageNumber: number): Promise<void> {
  await page
    .getByRole('navigation', { name: 'ページ切り替え（表の下）' })
    .getByRole('button', { name: String(pageNumber), exact: true })
    .click();
}
