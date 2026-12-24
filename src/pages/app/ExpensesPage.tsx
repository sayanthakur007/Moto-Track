import { useMemo, useState } from "react";
import { Pencil, Plus, Search, SearchX, Trash2, Wallet } from "lucide-react";
import { ConfirmDelete } from "@/components/shared/ConfirmDelete";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { EXPENSE_CATEGORIES } from "@/features/expenses/constants";
import { useDeleteExpense, useExpenses } from "@/features/expenses/hooks";
import { useFuelLogs } from "@/features/fuel/hooks";
import { useServiceRecords } from "@/features/service/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatMoney, todayISO, vehicleName } from "@/lib/format";
import type { OwnExpense } from "@/types/database";

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function ExpensesPage() {
  const { selectedVehicle, inScope } = useVehicleSelection();
  const { data: vehicles } = useVehicles();
  const expenses = useExpenses();
  const fuelLogs = useFuelLogs();
  const serviceRecords = useServiceRecords();
  const { isPending, error, retry } = combineQueries(expenses, fuelLogs, serviceRecords);
  const remove = useDeleteExpense();
  const openForm = useRecordForm();

  const [deleting, setDeleting] = useState<OwnExpense | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [period, setPeriod] = useState<"month" | "year">("month");

  const scoped = useMemo(() => expenses.data?.filter((expense) => inScope(expense.vehicle_id)) ?? [], [expenses.data, inScope]);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return scoped
      .filter((expense) => category === "all" || expense.category === category)
      .filter((expense) => !query || `${expense.description ?? ""} ${expense.category}`.toLowerCase().includes(query));
  }, [scoped, category, search]);

  // Fuel and service have their own tables, so their totals are added up from there.
  const summary = useMemo(() => {
    const prefix = todayISO().slice(0, period === "month" ? 7 : 4);
    const fuel = sum((fuelLogs.data ?? []).filter((log) => inScope(log.vehicle_id) && log.filled_on.startsWith(prefix)).map((log) => log.total_amount));
    const service = sum((serviceRecords.data ?? []).filter((record) => inScope(record.vehicle_id) && record.serviced_on.startsWith(prefix)).map((record) => record.total_cost));
    const other = sum(scoped.filter((expense) => expense.spent_on.startsWith(prefix)).map((expense) => expense.amount));
    return [
      { label: "Fuel", amount: fuel },
      { label: "Service", amount: service },
      { label: "Other", amount: other },
      { label: "Total", amount: fuel + service + other },
    ];
  }, [fuelLogs.data, serviceRecords.data, scoped, period, inScope]);

  const nameOf = (id: string) => vehicleName(vehicles?.find((vehicle) => vehicle.id === id));
  const clearFilters = () => {
    setSearch("");
    setCategory("all");
  };

  return (
    <>
      <PageHeader
        title="Expenses"
        description={selectedVehicle ? `Insurance, tolls, parking and other costs for your ${vehicleName(selectedVehicle)}.` : "Insurance, tolls, parking and other running costs."}
        actions={<Button onClick={() => openForm({ kind: "expense" })}><Plus /> Add expense</Button>}
      />

      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : (
        <>
          <Card>
            <CardContent>
              <Tabs value={period} onValueChange={(value) => setPeriod(value as "month" | "year")}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-semibold">What you spent</h2>
                  <TabsList aria-label="Period">
                    <TabsTrigger value="month">This month</TabsTrigger>
                    <TabsTrigger value="year">This year</TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value={period} className="mt-4" tabIndex={-1}>
                  <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {summary.map(({ label, amount }) => (
                      <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-xl font-bold tabular-nums">{formatMoney(amount)}</dd></div>
                    ))}
                  </dl>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {scoped.length === 0 ? (
            <EmptyState icon={Wallet} title="Record your first expense" description="Insurance, PUC, parking, tolls and fines add up. Keep them next to your fuel and service costs." actionLabel="Add expense" onAction={() => openForm({ kind: "expense" })} />
          ) : (
            <Card>
              <CardContent className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input type="search" placeholder="Search expenses" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" aria-label="Search expenses" />
                  </div>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="sm:w-52" aria-label="Category"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {EXPENSE_CATEGORIES.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {filtered.length === 0 ? (
                  <EmptyState icon={SearchX} title="No expenses match" description="Try another word or category." actionLabel="Clear filters" onAction={clearFilters} />
                ) : (
                  <>
                    <div className="hidden md:block">
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>Date</TableHead><TableHead>Category</TableHead><TableHead>Description</TableHead>{!selectedVehicle && <TableHead>Vehicle</TableHead>}<TableHead className="text-right">Amount</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow>
                        </TableHeader>
                        <TableBody>
                          {filtered.map((expense) => (
                            <TableRow key={expense.id}>
                              <TableCell>{formatDate(expense.spent_on)}</TableCell>
                              <TableCell><Badge variant="muted">{expense.category}</Badge></TableCell>
                              <TableCell className="max-w-56 truncate">{expense.description ?? "—"}</TableCell>
                              {!selectedVehicle && <TableCell>{nameOf(expense.vehicle_id)}</TableCell>}
                              <TableCell className="text-right font-semibold tabular-nums">{formatMoney(expense.amount)}</TableCell>
                              <TableCell><RowActions expense={expense} onEdit={() => openForm({ kind: "expense", expense })} onDelete={() => setDeleting(expense)} /></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    <ul className="grid gap-3 md:hidden">
                      {filtered.map((expense) => (
                        <li key={expense.id} className="rounded-xl border p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold">{expense.category}</p>
                              <p className="text-sm text-muted-foreground">{formatDate(expense.spent_on)}{!selectedVehicle && `, ${nameOf(expense.vehicle_id)}`}</p>
                            </div>
                            <p className="font-bold tabular-nums">{formatMoney(expense.amount)}</p>
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-3">
                            <p className="min-w-0 break-words text-sm">{expense.description}</p>
                            <RowActions expense={expense} onEdit={() => openForm({ kind: "expense", expense })} onDelete={() => setDeleting(expense)} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}

      <ConfirmDelete
        open={deleting !== null}
        title="Delete this expense?"
        description={`${deleting?.category ?? "The expense"} from ${formatDate(deleting?.spent_on)} is removed from your totals. This cannot be undone.`}
        actionLabel="Delete expense"
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function RowActions({ expense, onEdit, onDelete }: { expense: OwnExpense; onEdit: () => void; onDelete: () => void }) {
  const name = `${expense.category} from ${formatDate(expense.spent_on)}`;
  return (
    <div className="flex shrink-0 justify-end gap-1">
      <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit ${name}`}><Pencil /></Button>
      <Button variant="ghost" size="icon" className="text-destructive" onClick={onDelete} aria-label={`Delete ${name}`}><Trash2 /></Button>
    </div>
  );
}
