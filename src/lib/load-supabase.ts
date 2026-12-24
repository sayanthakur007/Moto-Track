import type { SupabaseClient } from "@supabase/supabase-js";

/** Downloads supabase-js on first use, for code that also runs on the landing page. */
export async function loadSupabase(): Promise<SupabaseClient> {
  const { requireSupabase } = await import("./supabase");
  return requireSupabase();
}
