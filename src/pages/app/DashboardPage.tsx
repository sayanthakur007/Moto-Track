import { Suspense, useMemo } from "react";
import { Link } from "react-router-dom";
import { Bell, Fuel, Gauge, IndianRupee, Plus, Route, UserRound, Wallet, Wrench } from "lucide-react";
import { ChartsSkeleton } from "@/components/shared/ChartCard";
import { LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { SetupChecklist } from "@/features/dashboard/components/SetupChecklist";
import { useExpenses } from "@/features/expenses/hooks";
import { useFuelLogs } from "@/features/fuel/hooks";
import { ReminderStatusBadge } from "@/features/reminders/components/ReminderStatusBadge";
import { useReminders } from "@/features/reminders/hooks";
import { useServiceRecords } from "@/features/service/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { useNearViewport } from "@/hooks/useNearViewport";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm, formatMoney, formatMoneyPrecise, todayISO, vehicleName } from "@/lib/format";
import { lazyPage } from "@/lib/lazy-page";
import { averageMileage, costPerKm, latestMileage, totalDistance } from "@/lib/mileage";
import { getReminderStatus } from "@/lib/reminders";

// Recharts is large, so it is only fetched when the charts are about to scroll into view.
const DashboardCharts = lazyPage(() => import("@/features/dashboard/components/DashboardCharts"), "DashboardCharts");

const URGENCY = { overdue: 0, due_soon: 1, upcoming: 2, done: 3 } as const;
const perLitre = (mileage: number | null) => (mileage === null ? "Not enough data" : `${mileage.toFixed(1)} km/L`);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function DashboardPage() {
  const { displayName } = useAuth();
  const { selectedVehicle } = useVehicleSelection();
  const { data: vehicles } = useVehicles();
  const openForm = useRecordForm();
  const isNew = vehicles?.length === 0;

  return (
    <>
      <PageHeader
        title={displayName ? `Welcome, ${displayName}` : "Welcome"}
        tabTitle="Dashboard"
        description={isNew ? "Three short steps and your logbook is ready." : selectedVehicle ? `How your ${vehicleName(selectedVehicle)} is doing.` : "How all your vehicles are doing."}
        actions={!isNew && (
          <>
            {/* On phones these two are in the quick-add menu. */}
            <Button variant="outline" className="hidden sm:inline-flex" onClick={() => openForm({ kind: "expense" })}><Wallet /> Add expense</Button>
            <Button variant="secondary" className="hidden sm:inline-flex" onClick={() => openForm({ kind: "service" })}><Wrench /> Add service</Button>
            <Button onClick={() => openForm({ kind: "fuel" })}><Plus /> Add fuel</Button>
          </>
        )}
      />
      <NamePrompt />
      <DashboardContent />
    </>
  );
}

function NamePrompt() {
  const { displayName, hasName } = useAuth();
  if (displayName === null || hasName) return null;
  return (
    <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-6">
      <UserRound className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-56 text-sm"><span className="font-semibold">Add your name.</span> Until then, MotoTrack shows “{displayName}” from your email address.</p>
      <Button variant="outline" size="sm" asChild><Link to="/app/profile#name">Add name</Link></Button>
    </Card>
  );
}

function DashboardContent() {
  const { inScope } = useVehicleSelection();
  const openForm = useRecordForm();
  const vehicles = useVehicles();
  const fuelLogs = useFuelLogs();
  const serviceRecords = useServiceRecords();
  const expenses = useExpenses();
  const reminders = useReminders();
  const { isPending, error, retry } = combineQueries(vehicles, fuelLogs, serviceRecords, expenses, reminders);
  const charts = useNearViewport<HTMLDivElement>("300px");

  const fuel = useMemo(() => fuelLogs.data?.filter((log) => inScope(log.vehicle_id)) ?? [], [fuelLogs.data, inScope]);
  const service = useMemo(() => serviceRecords.data?.filter((record) => inScope(record.vehicle_id)) ?? [], [serviceRecords.data, inScope]);
  const otherCosts = useMemo(() => expenses.data?.filter((expense) => inScope(expense.vehicle_id)) ?? [], [expenses.data, inScope]);

  const upcoming = useMemo(() => {
    const odometers = new Map(vehicles.data?.map((vehicle) => [vehicle.id, vehicle.current_odometer_km]));
    return (reminders.data ?? [])
      .filter((reminder) => !reminder.is_done && inScope(reminder.vehicle_id))
      .map((reminder) => ({ reminder, info: getReminderStatus(reminder, odometers.get(reminder.vehicle_id) ?? 0) }))
      .sort((a, b) => URGENCY[a.info.status] - URGENCY[b.info.status])
      .slice(0, 4);
  }, [reminders.data, vehicles.data, inScope]);

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (isPending || !vehicles.data) return <ContentSkeleton />;

  const checklist = (
    <SetupChecklist done={{ vehicle: vehicles.data.length > 0, fuel: !!fuelLogs.data?.length, reminder: !!reminders.data?.length }} />
  );
  if (vehicles.data.length === 0) return checklist;

  const thisMonth = todayISO().slice(0, 7);
  const fuelCost = costPerKm(fuel);
  const lastService = service[0];

  return (
    <>
      {checklist}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard icon={Route} label="Total distance" value={formatKm(totalDistance(fuel))} hint="Between first and last fill-up" />
        <StatCard icon={Gauge} label="Latest mileage" value={perLitre(latestMileage(fuel))} accent="success" />
        <StatCard icon={Gauge} label="Average mileage" value={perLitre(averageMileage(fuel))} accent="success" />
        <StatCard icon={Fuel} label="Fuel this month" value={formatMoney(sum(fuel.filter((log) => log.filled_on.startsWith(thisMonth)).map((log) => log.total_amount)))} />
        <StatCard icon={Wrench} label="Total maintenance" value={formatMoney(sum(service.map((record) => record.total_cost)))} />
        <StatCard icon={IndianRupee} label="Fuel cost per km" value={fuelCost === null ? "Not enough data" : formatMoneyPrecise(fuelCost)} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><h2 className="flex items-center gap-2 font-semibold"><Wrench className="h-5 w-5 text-primary" aria-hidden="true" /> Last service</h2></CardHeader>
          <CardContent>
            {lastService ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{lastService.category}</p>
                    <p className="text-sm text-muted-foreground">{lastService.service_centre ?? "Service centre not recorded"}</p>
                  </div>
                  <Badge variant="secondary">{formatMoney(lastService.total_cost)}</Badge>
                </div>
                <p className="mt-3 text-sm">{formatDate(lastService.serviced_on)} at {formatKm(lastService.odometer_km)}</p>
                <Button variant="outline" className="mt-4 w-full" asChild><Link to="/app/service">View all services</Link></Button>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">Record a service to keep the date, cost and bill in one place.</p>
                <Button variant="outline" className="mt-4 w-full" onClick={() => openForm({ kind: "service" })}>Add service</Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="flex items-center gap-2 font-semibold"><Bell className="h-5 w-5 text-primary" aria-hidden="true" /> Upcoming reminders</h2>
            <CardDescription>Most urgent first</CardDescription>
          </CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <>
                <p className="text-sm text-muted-foreground">Nothing is due. Add a reminder for insurance, PUC or the next oil change.</p>
                <Button variant="outline" className="mt-4" onClick={() => openForm({ kind: "reminder" })}>Add reminder</Button>
              </>
            ) : (
              <>
                <ul className="divide-y">
                  {upcoming.map(({ reminder, info }) => (
                    <li key={reminder.id} className="flex items-center justify-between gap-3 py-3 first:pt-0">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{reminder.title}</p>
                        <p className="text-sm text-muted-foreground">{info.label}</p>
                      </div>
                      <ReminderStatusBadge status={info.status} />
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="mt-2 w-full" asChild><Link to="/app/reminders">View all reminders</Link></Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div ref={charts.ref}>
        {charts.near ? (
          <Suspense fallback={<ChartsSkeleton count={4} />}>
            <DashboardCharts vehicles={vehicles.data} fuel={fuel} service={service} expenses={otherCosts} />
          </Suspense>
        ) : <ChartsSkeleton count={4} />}
      </div>
    </>
  );
}
