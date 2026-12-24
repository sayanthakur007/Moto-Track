import { useMemo, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";

const MINUTE = 60_000;

function createQueryClient() {
  return new QueryClient({
    // Saving refreshes the lists it touches, so data only has to be fetched again when it is several minutes old.
    defaultOptions: { queries: { staleTime: 5 * MINUTE, gcTime: 30 * MINUTE, retry: 1 } },
  });
}

/** Gives each signed-in account its own cache, so one person's records never show up for the next. */
export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new account needs a new cache
  const client = useMemo(createQueryClient, [userId]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
