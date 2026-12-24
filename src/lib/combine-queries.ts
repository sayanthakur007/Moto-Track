interface QueryState {
  isPending: boolean;
  isError: boolean;
  data: unknown;
  error: Error | null;
  refetch: () => unknown;
}

/** One answer for a page that needs several lists at once. Lists that are already on screen do not count as failed. */
export function combineQueries(...queries: QueryState[]) {
  const failed = queries.filter((query) => query.isError && query.data === undefined);
  return {
    isPending: queries.some((query) => query.isPending),
    error: failed[0]?.error ?? null,
    retry: () => failed.forEach((query) => void query.refetch()),
  };
}
