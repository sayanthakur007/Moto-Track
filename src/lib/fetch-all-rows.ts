const PAGE_SIZE = 1000;

interface Page {
  data: unknown[] | null;
  error: Error | null;
}

/** Supabase returns at most 1000 rows per request, so this keeps asking until it has them all. */
export async function fetchAllRows<Row>(fetchPage: (from: number, to: number) => PromiseLike<Page>): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const page = (data ?? []) as Row[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}
