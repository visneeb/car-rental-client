export interface Page<T> {
  data: T[];
  meta: { total: number; totalPages: number };
}

export async function loadAfter<T extends { id: string }>(
  loaded: T[],
  pageSize: number,
  fetchPage: (page: number) => Promise<Page<T>>,
) {
  const seen = new Set(loaded.map((x) => x.id));
  let page = Math.floor(loaded.length / pageSize) + 1;
  for (;;) {
    const { data, meta } = await fetchPage(page);
    const fresh = data.filter((x) => !seen.has(x.id));
    const last = page >= meta.totalPages;
    if (fresh.length > 0 || last)
      return { fresh, total: meta.total, done: last };
    page++;
  }
}
