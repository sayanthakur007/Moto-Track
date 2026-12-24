import { Activity, Bell, Bike, Fuel, History, LayoutDashboard, Mail, Receipt, Settings, Users, Wallet, Wrench, type LucideIcon } from "lucide-react";
import type { RecordFormRequest } from "@/contexts/RecordFormContext";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Only active on this exact path. */
  end?: boolean;
}

export const APP_NAV: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/vehicles", label: "Vehicles", icon: Bike },
  { to: "/app/fuel", label: "Fuel Log", icon: Fuel },
  { to: "/app/service", label: "Service Records", icon: Wrench },
  { to: "/app/expenses", label: "Expenses", icon: Wallet },
  { to: "/app/reminders", label: "Reminders", icon: Bell },
  { to: "/app/timeline", label: "Timeline", icon: History },
  { to: "/app/reports", label: "Reports", icon: Receipt },
  { to: "/app/profile", label: "Profile & Settings", icon: Settings },
];

/** Two on each side of the add button. */
export const BOTTOM_NAV: NavItem[] = [
  { to: "/app", label: "Home", icon: LayoutDashboard, end: true },
  { to: "/app/fuel", label: "Fuel", icon: Fuel },
  { to: "/app/service", label: "Service", icon: Wrench },
  { to: "/app/expenses", label: "Expenses", icon: Wallet },
];

export const QUICK_ADD: { kind: RecordFormRequest["kind"]; label: string; hint: string; icon: LucideIcon }[] = [
  { kind: "fuel", label: "Fuel", hint: "A fill-up at the pump", icon: Fuel },
  { kind: "service", label: "Service", hint: "Work done, parts and the bill", icon: Wrench },
  { kind: "expense", label: "Expense", hint: "Insurance, tolls, parking and more", icon: Wallet },
  { kind: "reminder", label: "Reminder", hint: "By date or odometer reading", icon: Bell },
  { kind: "vehicle", label: "Vehicle", hint: "A motorcycle, scooter or car", icon: Bike },
];

export const ADMIN_NAV: NavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/vehicles", label: "Vehicles", icon: Bike },
  { to: "/admin/activity", label: "Activity", icon: Activity },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];
