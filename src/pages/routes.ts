import { loadSupabase } from "@/lib/load-supabase";
import { lazyPage } from "@/lib/lazy-page";

// Every route is its own download. Nothing here is fetched until it is rendered or preloaded.
export const LandingPage = lazyPage(() => import("./landing/LandingPage"), "LandingPage");

export const LoginPage = lazyPage(() => import("./auth/LoginPage"), "LoginPage");
export const RegisterPage = lazyPage(() => import("./auth/RegisterPage"), "RegisterPage");
export const ForgotPasswordPage = lazyPage(() => import("./auth/ForgotPasswordPage"), "ForgotPasswordPage");
export const ResetPasswordPage = lazyPage(() => import("./auth/ResetPasswordPage"), "ResetPasswordPage");

export const AppLayout = lazyPage(() => import("@/components/layout/AppLayout"), "AppLayout");
export const DashboardPage = lazyPage(() => import("./app/DashboardPage"), "DashboardPage");
export const VehiclesPage = lazyPage(() => import("./app/VehiclesPage"), "VehiclesPage");
export const FuelLogPage = lazyPage(() => import("./app/FuelLogPage"), "FuelLogPage");
export const ServiceRecordsPage = lazyPage(() => import("./app/ServiceRecordsPage"), "ServiceRecordsPage");
export const ExpensesPage = lazyPage(() => import("./app/ExpensesPage"), "ExpensesPage");
export const RemindersPage = lazyPage(() => import("./app/RemindersPage"), "RemindersPage");
export const TimelinePage = lazyPage(() => import("./app/TimelinePage"), "TimelinePage");
export const ReportsPage = lazyPage(() => import("./app/ReportsPage"), "ReportsPage");
export const ProfilePage = lazyPage(() => import("./app/ProfilePage"), "ProfilePage");

export const AdminLayout = lazyPage(() => import("@/components/layout/AdminLayout"), "AdminLayout");
export const AdminOverviewPage = lazyPage(() => import("./admin/AdminOverviewPage"), "AdminOverviewPage");
export const AdminUsersPage = lazyPage(() => import("./admin/AdminUsersPage"), "AdminUsersPage");
export const AdminVehiclesPage = lazyPage(() => import("./admin/AdminVehiclesPage"), "AdminVehiclesPage");
export const AdminActivityPage = lazyPage(() => import("./admin/AdminActivityPage"), "AdminActivityPage");
export const AdminMessagesPage = lazyPage(() => import("./admin/AdminMessagesPage"), "AdminMessagesPage");

const PAGES: Record<string, { preload: () => Promise<unknown> }> = {
  "/": LandingPage,
  "/login": LoginPage,
  "/register": RegisterPage,
  "/forgot-password": ForgotPasswordPage,
  "/reset-password": ResetPasswordPage,
  "/app": DashboardPage,
  "/app/vehicles": VehiclesPage,
  "/app/fuel": FuelLogPage,
  "/app/service": ServiceRecordsPage,
  "/app/expenses": ExpensesPage,
  "/app/reminders": RemindersPage,
  "/app/timeline": TimelinePage,
  "/app/reports": ReportsPage,
  "/app/profile": ProfilePage,
  "/admin": AdminOverviewPage,
  "/admin/users": AdminUsersPage,
  "/admin/vehicles": AdminVehiclesPage,
  "/admin/activity": AdminActivityPage,
  "/admin/messages": AdminMessagesPage,
};

// A failed preload is not a problem yet: rendering the page asks again and reports it.
const quietly = (load: Promise<unknown>) => load.catch(() => undefined);

/** Downloads a page ahead of a click, for links that are being pointed at. */
export function preloadPage(path: string) {
  if (PAGES[path]) void quietly(PAGES[path].preload());
}

/** Downloads everything the first screen needs at the same time, instead of one file after another. */
export function preloadFirstScreen(pathname: string): Promise<unknown> {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const inApp = path.startsWith("/app");
  const inAdmin = path.startsWith("/admin");
  // The sign-in pages only need Supabase once their form is sent.
  if (inApp || inAdmin) void quietly(loadSupabase());
  return Promise.all([
    PAGES[path] && quietly(PAGES[path].preload()),
    inApp && quietly(AppLayout.preload()),
    inAdmin && quietly(AdminLayout.preload()),
  ]);
}
