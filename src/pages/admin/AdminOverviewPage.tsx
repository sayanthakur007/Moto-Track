import { Suspense, useMemo } from "react";
import { Bike, Fuel, Users, Wallet, Wrench } from "lucide-react";
import { ChartsSkeleton } from "@/components/shared/ChartCard";
import { LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { StatCard } from "@/components/shared/StatCard";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { useAdminExpenses, useAdminFuelLogs, useAdminProfiles, useAdminServiceRecords, useAdminVehicles } from "@/features/admin/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import { lazyPage } from "@/lib/lazy-page";

const AdminCharts = lazyPage(() => import("@/features/admin/components/AdminCharts"), "AdminCharts");

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function AdminOverviewPage() {
  const profiles = useAdminProfiles();
  const vehicles = useAdminVehicles();
  const fuelLogs = useAdminFuelLogs();
  const serviceRecords = useAdminServiceRecords();
  const expenses = useAdminExpenses();
  const { isPending, error, retry } = combineQueries(profiles, vehicles, fuelLogs, serviceRecords, expenses);

  const activity = useMemo(() => [
    ...(fuelLogs.data ?? []).map((log) => ({ id: `f-${log.id}`, label: "Fuel entry", date: log.created_at, amount: log.total_amount })),
    ...(serviceRecords.data ?? []).map((record) => ({ id: `s-${record.id}`, label: `Service: ${record.category}`, date: record.created_at, amount: record.total_cost })),
    ...(expenses.data ?? []).map((expense) => ({ id: `e-${expense.id}`, label: `Expense: ${expense.category}`, date: expense.created_at, amount: expense.amount })),
  ].sort((a, b) => b.date.localeCompare(a.date)), [fuelLogs.data, serviceRecords.data, expenses.data]);

  return (
    <>
      <PageHeader title="Overview" description="Users, vehicles and records across MotoTrack." />
      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard icon={Users} label="Users" value={formatNumber(profiles.data?.length)} />
            <StatCard icon={Bike} label="Vehicles" value={formatNumber(vehicles.data?.length)} />
            <StatCard icon={Fuel} label="Fuel entries" value={formatNumber(fuelLogs.data?.length)} />
            <StatCard icon={Wrench} label="Service records" value={formatNumber(serviceRecords.data?.length)} />
            <StatCard icon={Wallet} label="Tracked spend" value={formatMoney(sum(activity.map((item) => item.amount)))} accent="success" />
          </div>
          <Suspense fallback={<ChartsSkeleton count={3} />}>
            <AdminCharts profiles={profiles.data ?? []} vehicles={vehicles.data ?? []} />
          </Suspense>
          <Card>
            <CardHeader><h2 className="font-semibold leading-none tracking-tight">Recent activity</h2><CardDescription>Latest entries across all users</CardDescription></CardHeader>
            <CardContent>
              {activity.length === 0 ? <p className="text-sm text-muted-foreground">Entries appear here as people add them.</p> : (
                <ul className="divide-y">
                  {activity.slice(0, 8).map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0"><p className="truncate text-sm font-medium">{item.label}</p><p className="text-xs text-muted-foreground">{formatDateTime(item.date)}</p></div>
                      <span className="text-sm font-semibold tabular-nums">{formatMoney(item.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </>
  );
}
