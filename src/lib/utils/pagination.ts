type PageSlice<T> = {
  /** `requestedPage` clamped to `totalPages`, so a shrunk list never shows an empty page. */
  currentPage: number;
  /** At least 1, even for an empty list. */
  totalPages: number;
  rows: T[];
};

export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number,
): PageSlice<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);
  const start = (currentPage - 1) * pageSize;

  return { currentPage, totalPages, rows: items.slice(start, start + pageSize) };
}
