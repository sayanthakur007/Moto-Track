import { useMemo, useState } from "react";
import { Activity, Fuel, Wallet, Wrench } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminProfiles, useAdminFuelLogs, useAdminServiceRecords, useAdminExpenses } from "@/features/admin/hooks";
import { profileName } from "@/features/admin/api";
import { combineQueries } from "@/lib/combine-queries";
import { formatDateTime, formatMoney } from "@/lib/format";

type Filter = "all" | "fuel" | "service" | "expense";

export function AdminActivityPage() {
  const profileQuery = useAdminProfiles();
  const fuelQuery = useAdminFuelLogs();
  const serviceQuery = useAdminServiceRecords();
  const expenseQuery = useAdminExpenses();
  const { isPending, error, retry } = combineQueries(profileQuery, fuelQuery, serviceQuery, expenseQuery);
  const profiles = profileQuery.data;
  const fuelLogs = fuelQuery.data;
  const serviceRecords = serviceQuery.data;
  const expenses = expenseQuery.data;
  const [filter, setFilter] = useState<Filter>("all");

  const ownerName = useMemo(() => new Map(profiles?.map((p) => [p.id, profileName(p)])), [profiles]);

  const items = useMemo(() => {
    const list: { id: string; kind: Filter; label: string; owner: string; date: string; amount: string }[] = [];
    if (filter === "all" || filter === "fuel") {
      for (const l of fuelLogs ?? []) list.push({ id: `f-${l.id}`, kind: "fuel", label: "Fuel entry", owner: ownerName.get(l.user_id) ?? "—", date: l.created_at, amount: formatMoney(l.total_amount) });
    }
    if (filter === "all" || filter === "service") {
      for (const l of serviceRecords ?? []) list.push({ id: `s-${l.id}`, kind: "service", label: `Service · ${l.category}`, owner: ownerName.get(l.user_id) ?? "—", date: l.created_at, amount: formatMoney(l.total_cost) });
    }
    if (filter === "all" || filter === "expense") {
      for (const l of expenses ?? []) list.push({ id: `e-${l.id}`, kind: "expense", label: `Expense · ${l.category}`, owner: ownerName.get(l.user_id) ?? "—", date: l.created_at, amount: formatMoney(l.amount) });
    }
    return list.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 100);
  }, [fuelLogs, serviceRecords, expenses, filter, ownerName]);

  const iconFor = (kind: Filter) => (kind === "fuel" ? Fuel : kind === "service" ? Wrench : Wallet);

  return (
    <>
      <PageHeader title="Activity" description="The latest 100 entries across all users (read-only)." />
      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : (
        <>
      <div className="flex flex-wrap gap-2">
        {(["all", "fuel", "service", "expense"] as Filter[]).map((f) => (
          <Button key={f} variant={filter === f ? "default" : "outline"} size="sm" onClick={() => setFilter(f)} className="capitalize">{f}</Button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Activity} title="No activity" description="Entries will appear here as users log data." />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <ul className="divide-y">
            {items.map((item) => {
              const Icon = iconFor(item.kind);
              return (
                <li key={item.id} className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.owner} · {formatDateTime(item.date)}</p>
                  </div>
                  <Badge variant="muted" className="capitalize">{item.kind}</Badge>
                  <span className="font-semibold">{item.amount}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
        </>
      )}
    </>
  );
}
