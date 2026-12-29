import type { Session } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

/**
 * The session supabase-js saved on an earlier visit, read without downloading the library. It lets the
 * app draw straight away. supabase-js still checks and renews it, and the database still decides what
 * it may read, so an old one leads back to the login page.
 */
export function readStoredSession(): Session | null {
  if (!supabaseEnv) return null;
  try {
    // The key supabase-js uses by default.
    const project = new URL(supabaseEnv.url).hostname.split(".")[0];
    const stored = JSON.parse(localStorage.getItem(`sb-${project}-auth-token`) ?? "null") as Session | null;
    return stored?.access_token && stored.user?.id ? stored : null;
  } catch {
    return null;
  }
}

/** Confirmation, OAuth and password reset links come back with the session, or an error, in the address. */
export function hasAuthRedirect(): boolean {
  return supabaseEnv !== null && /[#&?](access_token|code|error|error_description)=/.test(window.location.hash + window.location.search);
}

/** Reads an OAuth error message from the URL hash or query string, if one is present. */
export function readAuthRedirectError(): string | null {
  if (!supabaseEnv) return null;
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const description = searchParams.get("error_description") ?? hashParams.get("error_description");
  const code = searchParams.get("error") ?? hashParams.get("error");
  if (!description && !code) return null;
  return description ? description.replace(/\+/g, " ") : "Authentication was canceled or could not be completed.";
}
