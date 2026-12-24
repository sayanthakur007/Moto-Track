import { useAuth } from "@/contexts/AuthContext";

/** The signed-in visitor's dashboard, or null when nobody is signed in. */
export function useDashboardPath(): string | null {
  const { user, role } = useAuth();
  if (!user) return null;
  // Until the role has loaded this is /app, which sends admins on to /admin.
  return role === "admin" ? "/admin" : "/app";
}
