import { Suspense, useMemo } from "react";
import { Link } from "react-router-dom";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useReminders } from "@/features/reminders/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { lazyPage } from "@/lib/lazy-page";
import { getReminderStatus } from "@/lib/reminders";
import { ThemeToggle } from "./ThemeToggle";

// The menus are only needed once somebody taps them, so the page does not wait for their code.
const VehicleSwitcher = lazyPage(() => import("./VehicleSwitcher"), "VehicleSwitcher");
const UserMenu = lazyPage(() => import("./UserMenu"), "UserMenu");

function useDueReminders(): number {
  const { data: vehicles } = useVehicles();
  const { data: reminders } = useReminders();
  return useMemo(() => {
    const odometers = new Map(vehicles?.map((vehicle) => [vehicle.id, vehicle.current_odometer_km]));
    return (reminders ?? []).filter((reminder) => {
      const { status } = getReminderStatus(reminder, odometers.get(reminder.vehicle_id) ?? 0);
      return status === "overdue" || status === "due_soon";
    }).length;
  }, [vehicles, reminders]);
}

export function AppHeader({ onOpenMenu }: { onOpenMenu: () => void }) {
  const due = useDueReminders();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur print:hidden">
      <div className="flex h-16 items-center gap-1.5 px-2 sm:gap-3 sm:px-6 lg:px-8">
        <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 md:hidden" onClick={onOpenMenu} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
        <div className="h-11 min-w-0 flex-1 sm:h-10 sm:max-w-60">
          <Suspense fallback={<Skeleton className="h-full" />}><VehicleSwitcher /></Suspense>
        </div>
        <div className="ml-auto flex items-center gap-0.5 sm:gap-2">
          <Button variant="ghost" size="icon" className="relative h-11 w-11" asChild>
            <Link to="/app/reminders" aria-label={due > 0 ? `Reminders, ${due} need attention` : "Reminders"}>
              <Bell className="h-5 w-5" />
              {due > 0 && (
                <span aria-hidden="true" className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">{due}</span>
              )}
            </Link>
          </Button>
          {/* On phones the theme choice is in the account menu, which leaves room for the vehicle name. */}
          <div className="hidden sm:block"><ThemeToggle /></div>
          <Suspense fallback={<div className="p-1"><Skeleton className="h-9 w-9 rounded-full" /></div>}><UserMenu /></Suspense>
        </div>
      </div>
    </header>
  );
}
