import { Suspense, useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { FullPageSkeleton } from "@/components/shared/PageSkeleton";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ProtectedRoute, PublicRoute, RequireSupabase } from "@/features/auth/guards";
import { lazyPage } from "@/lib/lazy-page";
import { notify } from "@/lib/notify";
import { hasAuthRedirect, readAuthRedirectError } from "@/lib/stored-session";
import {
  AdminActivityPage, AdminLayout, AdminMessagesPage, AdminOverviewPage, AdminUsersPage, AdminVehiclesPage,
  AppLayout, DashboardPage, ExpensesPage, FuelLogPage, ProfilePage, RemindersPage, ReportsPage, ServiceRecordsPage, TimelinePage, VehiclesPage,
  ForgotPasswordPage, LandingPage, LoginPage, RegisterPage, ResetPasswordPage,
} from "@/pages/routes";

const Toaster = lazyPage(() => import("@/components/ui/sonner"), "Toaster");

/** The landing page has its own, inside the contact form, so that page starts without this download. */
function Toasts() {
  const { pathname } = useLocation();
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);
  return pathname === "/" || !settled ? null : <Suspense fallback={null}><Toaster /></Suspense>;
}

function PageFallback() {
  const { pathname } = useLocation();
  return pathname === "/" ? null : <FullPageSkeleton />;
}

/** Handles OAuth callbacks landing on window.location.origin ("/") while keeping normal visits to "/" on LandingPage. */
function OAuthCallbackHandler({ children }: { children: ReactNode }) {
  const { user, role, loading, profileError } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [redirectError] = useState<string | null>(() => (window.location.pathname === "/" ? readAuthRedirectError() : null));
  const [awaitingCallback, setAwaitingCallback] = useState<boolean>(
    () => window.location.pathname === "/" && hasAuthRedirect() && !readAuthRedirectError()
  );

  useEffect(() => {
    if (!redirectError) return;
    window.history.replaceState({}, document.title, window.location.pathname);
    notify.error("Google sign-in failed", redirectError);
    navigate("/login", { replace: true });
  }, [redirectError, navigate]);

  useEffect(() => {
    if (!awaitingCallback || loading) return;
    if (!user) {
      setAwaitingCallback(false);
      notify.error("Sign-in failed", "Could not complete Google sign-in. Please try again.");
      navigate("/login", { replace: true });
      return;
    }
    if (!role && !profileError) return;
    setAwaitingCallback(false);
    navigate(role === "admin" ? "/admin" : "/app", { replace: true });
  }, [awaitingCallback, loading, user, role, profileError, navigate]);

  if (pathname === "/" && (redirectError || awaitingCallback)) {
    return <FullPageSkeleton />;
  }
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <OAuthCallbackHandler>
              <Suspense fallback={<PageFallback />}>
                <Routes>
                <Route path="/" element={<LandingPage />} />

                <Route element={<RequireSupabase />}>
                  <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                  <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
                  <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />

                  <Route path="/app" element={<ProtectedRoute role="user"><AppLayout /></ProtectedRoute>}>
                    <Route index element={<DashboardPage />} />
                    <Route path="vehicles" element={<VehiclesPage />} />
                    <Route path="fuel" element={<FuelLogPage />} />
                    <Route path="service" element={<ServiceRecordsPage />} />
                    <Route path="expenses" element={<ExpensesPage />} />
                    <Route path="reminders" element={<RemindersPage />} />
                    <Route path="timeline" element={<TimelinePage />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                  </Route>

                  <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="vehicles" element={<AdminVehiclesPage />} />
                    <Route path="activity" element={<AdminActivityPage />} />
                    <Route path="messages" element={<AdminMessagesPage />} />
                  </Route>
                </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </OAuthCallbackHandler>
          </ErrorBoundary>
          <Toasts />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
