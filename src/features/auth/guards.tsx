import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { ConfigureSupabase } from "@/components/shared/ConfigureSupabase";
import { LoadError } from "@/components/shared/EmptyState";
import { FullPageSkeleton } from "@/components/shared/PageSkeleton";
import { useAuth } from "@/contexts/AuthContext";
import { isSupabaseConfigured } from "@/lib/env";
import type { Role } from "@/types/database";

/** Everything except the landing page needs Supabase, so ask for the credentials when they are missing. */
export function RequireSupabase() {
  return isSupabaseConfigured ? <Outlet /> : <ConfigureSupabase />;
}

export function ProtectedRoute({ role: required, children }: { role: Role; children: ReactNode }) {
  const { user, role, loading, profileError, refreshProfile } = useAuth();
  if (loading) return <FullPageSkeleton />;
  if (!user) return <Navigate to="/login" replace />;
  if (required === "admin") {
    if (profileError) return <div className="mx-auto max-w-xl p-4 pt-20"><LoadError error={profileError} onRetry={refreshProfile} /></div>;
    if (!role) return <FullPageSkeleton />;
    return role === "admin" ? children : <Navigate to="/app" replace />;
  }
  // The app opens while the role is still loading, so its data is requested at the same time as the profile.
  return role === "admin" ? <Navigate to="/admin" replace /> : children;
}

/** For the sign-in pages: people who are already signed in go to their own dashboard. */
export function PublicRoute({ children }: { children: ReactNode }) {
  const { user, role, loading, profileError } = useAuth();
  if (loading || (user && !role && !profileError)) return <FullPageSkeleton />;
  if (user) return <Navigate to={role === "admin" ? "/admin" : "/app"} replace />;
  return children;
}
