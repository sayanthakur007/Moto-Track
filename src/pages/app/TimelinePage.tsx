import { useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { Fuel, History, Wallet, Wrench } from "lucide-react";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Button } from "@/components/ui/button";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { useExpenses } from "@/features/expenses/hooks";
import { useFuelLogs } from "@/features/fuel/hooks";
import { useServiceRecords } from "@/features/service/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm, formatMoney, formatNumber, vehicleName } from "@/lib/format";

const KINDS = {
  fuel: { label: "Fuel", icon: Fuel },
  service: { label: "Service", icon: Wrench },
  expense: { label: "Expenses", icon: Wallet },
} as const;
type Kind = keyof typeof KINDS;

interface TimelineItem {
  id: string;
  kind: Kind;
  vehicleId: string;
  date: string;
  title: string;
  detail: string;
  amount: number;
}

export function TimelinePage() {
  const { selectedVehicle, inScope } = useVehicleSelection();
  const fuelLogs = useFuelLogs();
  const serviceRecords = useServiceRecords();
  const expenses = useExpenses();
  const { isPending, error, retry } = combineQueries(fuelLogs, serviceRecords, expenses);
  const openForm = useRecordForm();
  const [filter, setFilter] = useState<Kind | "all">("all");

  const items = useMemo<TimelineItem[]>(() => [
    ...(fuelLogs.data ?? []).map((log) => ({ id: `fuel-${log.id}`, kind: "fuel" as const, vehicleId: log.vehicle_id, date: log.filled_on, title: log.is_full_tank ? "Full tank" : "Partial fill", detail: `${formatNumber(log.litres, 2)} L at ${formatKm(log.odometer_km)}`, amount: log.total_amount })),
    ...(serviceRecords.data ?? []).map((record) => ({ id: `service-${record.id}`, kind: "service" as const, vehicleId: record.vehicle_id, date: record.serviced_on, title: record.category, detail: `${record.service_centre ? `${record.service_centre}, ` : ""}at ${formatKm(record.odometer_km)}`, amount: record.total_cost })),
    ...(expenses.data ?? []).map((expense) => ({ id: `expense-${expense.id}`, kind: "expense" as const, vehicleId: expense.vehicle_id, date: expense.spent_on, title: expense.category, detail: expense.description ?? "", amount: expense.amount })),
  ].filter((item) => inScope(item.vehicleId)).sort((a, b) => b.date.localeCompare(a.date)), [fuelLogs.data, serviceRecords.data, expenses.data, inScope]);

  const months = useMemo(() => {
    const groups = new Map<string, TimelineItem[]>();
    for (const item of items) {
      if (filter !== "all" && item.kind !== filter) continue;
      const month = item.date.slice(0, 7);
      groups.set(month, [...(groups.get(month) ?? []), item]);
    }
    return [...groups];
  }, [items, filter]);

  return (
    <>
      <PageHeader title="Timeline" description={selectedVehicle ? `Everything that happened to your ${vehicleName(selectedVehicle)}.` : "Fill-ups, services and expenses in one history."} />

      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : items.length === 0 ? (
        <EmptyState icon={History} title="Your history starts here" description="Fill-ups, services and expenses you record are listed by month." actionLabel="Add fuel" onAction={() => openForm({ kind: "fuel" })} />
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
            {(["all", "fuel", "service", "expense"] as const).map((kind) => (
              <Button key={kind} variant={filter === kind ? "default" : "outline"} size="sm" aria-pressed={filter === kind} onClick={() => setFilter(kind)}>{kind === "all" ? "All" : KINDS[kind].label}</Button>
            ))}
          </div>
          {months.length === 0 && <p className="rounded-xl border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">Nothing of this type yet.</p>}
          {months.map(([month, entries]) => (
            <section key={month} aria-labelledby={`month-${month}`}>
              <h2 id={`month-${month}`} className="font-semibold">{format(parseISO(`${month}-01`), "MMMM yyyy")}</h2>
              <ol className="mt-4 ml-4 space-y-3 border-l-2 pl-7">
                {entries.map((item) => {
                  const Icon = KINDS[item.kind].icon;
                  return (
                    <li key={item.id} className="relative flex items-start justify-between gap-4 rounded-xl border bg-card p-4">
                      <span className="absolute -left-[45px] top-4 flex h-8 w-8 items-center justify-center rounded-full border bg-card text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                      <div className="min-w-0">
                        <h3 className="font-semibold">{item.title}</h3>
                        {item.detail && <p className="break-words text-sm text-muted-foreground">{item.detail}</p>}
                        <p className="text-sm text-muted-foreground">{formatDate(item.date)}</p>
                      </div>
                      <p className="shrink-0 font-bold tabular-nums">{formatMoney(item.amount)}</p>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </>
      )}
    </>
  );
}
