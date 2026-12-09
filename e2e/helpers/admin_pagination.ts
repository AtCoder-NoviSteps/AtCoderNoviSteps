import { expect, type Locator, type Page } from '@playwright/test';

const TOP_PAGINATION = 'ページ切り替え（表の上）';
const BOTTOM_PAGINATION = 'ページ切り替え（表の下）';

/** Asserts that the pagination navs above and below the table both mark `pageNumber` as current. */
export async function expectCurrentPage(page: Page, pageNumber: number): Promise<void> {
  for (const name of [TOP_PAGINATION, BOTTOM_PAGINATION]) {
    await expect(
      page.getByRole('navigation', { name }).locator('[aria-current="page"]'),
    ).toHaveText(String(pageNumber));
  }
}

/** Returns the button for `pageNumber` in the pagination nav below the table. */
export function getPageButton(page: Page, pageNumber: number): Locator {
  return page
    .getByRole('navigation', { name: BOTTOM_PAGINATION })
    .getByRole('button', { name: String(pageNumber), exact: true });
}
