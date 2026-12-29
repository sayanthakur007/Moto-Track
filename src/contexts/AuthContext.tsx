import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Session, SupabaseClient, User } from "@supabase/supabase-js";
import { loadSupabase } from "@/lib/load-supabase";
import { hasAuthRedirect, readStoredSession } from "@/lib/stored-session";
import type { OwnProfile, ProfileUpdate, Role } from "@/types/database";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  /** The one copy of the profile. Header, sidebar, dashboard and settings all read from here. */
  profile: OwnProfile | null;
  profileError: Error | null;
  /** Null until the profile has loaded. */
  role: Role | null;
  /** True until it is known whether somebody is signed in. */
  loading: boolean;
  /** The full name, or the start of the email address without one. Null until the profile has loaded. */
  displayName: string | null;
  hasName: boolean;
  signIn: (email: string, password: string, expectedRole: Role) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (changes: ProfileUpdate) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PROFILE_COLUMNS = "id, full_name, role, avatar_url";

/** Null means the account has no row in profiles. Anything else that goes wrong is thrown. */
async function fetchProfile(userId: string): Promise<OwnProfile | null> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("profiles").select(PROFILE_COLUMNS).eq("id", userId).maybeSingle();
  if (error) throw error;
  return data as OwnProfile | null;
}

interface LoadedProfile {
  userId: string;
  profile: OwnProfile | null;
  error: Error | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readStoredSession);
  // Only links from emails need a wait. Otherwise the stored session, or its absence, is the answer.
  const [loading, setLoading] = useState(hasAuthRedirect);
  const [loaded, setLoaded] = useState<LoadedProfile | null>(null);
  const subscription = useRef<{ unsubscribe: () => void } | null>(null);
  const checkingRole = useRef(false);

  const user = session?.user ?? null;
  const userId = user?.id;
  // Tied to the user id, so one account's profile can never show for another.
  const own = loaded && loaded.userId === userId ? loaded : null;

  /** Loads supabase-js on first use and follows session changes from then on. */
  const connect = useCallback(async (): Promise<SupabaseClient> => {
    const sb = await loadSupabase();
    if (!subscription.current) {
      // Only stores the session. Requests are not made in here, because supabase-js waits for this callback.
      const { data } = sb.auth.onAuthStateChange((_event, next) => {
        if (checkingRole.current) return;
        setSession(next);
        setLoading(false);
      });
      subscription.current = data.subscription;
    }
    return sb;
  }, []);

  useEffect(() => {
    // People who are signed out get by without the library until they submit a form.
    if (hasAuthRedirect() || readStoredSession()) {
      connect().catch((error) => {
        console.error("Session:", error);
        setLoading(false);
      });
    }
    return () => {
      subscription.current?.unsubscribe();
      subscription.current = null;
    };
  }, [connect]);

  const loadProfile = useCallback(async (id: string) => {
    try {
      setLoaded({ userId: id, profile: await fetchProfile(id), error: null });
    } catch (error) {
      console.error("Profile:", error);
      setLoaded({ userId: id, profile: null, error: error as Error });
    }
  }, []);

  const needsProfile = userId !== undefined && own === null;
  useEffect(() => {
    if (needsProfile && userId) void loadProfile(userId);
  }, [needsProfile, userId, loadProfile]);

  const signIn = useCallback(async (email: string, password: string, expectedRole: Role) => {
    const sb = await connect();
    // The session is published only after the role check, so the wrong tab never opens the app.
    checkingRole.current = true;
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      let profile: OwnProfile | null;
      try {
        profile = await fetchProfile(data.user.id);
      } catch {
        await sb.auth.signOut();
        throw new Error("Your profile could not be loaded. Check your connection and try again.");
      }
      const role = profile?.role ?? "user";
      if (role !== expectedRole) {
        await sb.auth.signOut();
        throw new Error(expectedRole === "admin" ? "This account is not an admin account" : "This is an admin account. Please use the Admin Login tab.");
      }
      setLoaded({ userId: data.user.id, profile, error: null });
      setSession(data.session);
      setLoading(false);
    } finally {
      checkingRole.current = false;
    }
  }, [connect]);

  const signInWithGoogle = useCallback(async () => {
    const sb = await connect();
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
  }, [connect]);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const sb = await connect();
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
    if (error) throw error;
    // With email confirmation on, Supabase reports an existing address this way instead of as an error.
    if (data.user && data.user.identities?.length === 0) throw new Error("An account with this email already exists. Sign in instead.");
    return { needsConfirmation: !data.session };
  }, [connect]);

  const signOut = useCallback(async () => {
    const sb = await connect();
    await sb.auth.signOut();
    setLoaded(null);
    setSession(null);
  }, [connect]);

  const resetPassword = useCallback(async (email: string) => {
    const sb = await loadSupabase();
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  }, []);

  const updateProfile = useCallback(async (changes: ProfileUpdate) => {
    if (!userId) throw new Error("You are signed out. Sign in and try again.");
    const sb = await loadSupabase();
    // .single() turns "no row was changed" into an error. Without it, a save that did nothing looked like a success.
    const { data, error } = await sb.from("profiles").update(changes).eq("id", userId).select(PROFILE_COLUMNS).single();
    if (error) {
      throw error.code === "PGRST116" ? new Error("This account has no profile row that it may change.") : error;
    }
    setLoaded({ userId, profile: data as OwnProfile, error: null });
  }, [userId]);

  const refreshProfile = useCallback(async () => {
    if (userId) await loadProfile(userId);
  }, [userId, loadProfile]);

  const value = useMemo<AuthContextValue>(() => {
    const profile = own?.profile ?? null;
    const fullName = profile?.full_name?.trim() ?? "";
    return {
      session,
      user,
      profile,
      profileError: own?.error ?? null,
      role: own && !own.error ? profile?.role ?? "user" : null,
      loading,
      displayName: own ? fullName || user?.email?.split("@")[0] || "Rider" : null,
      hasName: fullName !== "",
      signIn,
      signInWithGoogle,
      signUp,
      signOut,
      resetPassword,
      updateProfile,
      refreshProfile,
    };
  }, [session, user, own, loading, signIn, signInWithGoogle, signUp, signOut, resetPassword, updateProfile, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
