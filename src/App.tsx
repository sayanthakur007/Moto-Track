import { Suspense, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { FullPageSkeleton } from "@/components/shared/PageSkeleton";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ProtectedRoute, PublicRoute, RequireSupabase } from "@/features/auth/guards";
import { lazyPage } from "@/lib/lazy-page";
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

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ErrorBoundary>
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
          </ErrorBoundary>
          <Toasts />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
