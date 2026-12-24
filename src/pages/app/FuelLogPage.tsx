import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Download, Fuel, Pencil, Plus, Search, SearchX, Trash2 } from "lucide-react";
import { ConfirmDelete } from "@/components/shared/ConfirmDelete";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { useDeleteFuelLog, useFuelLogs } from "@/features/fuel/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { formatDate, formatKm, formatMoney, formatMoneyPrecise, formatNumber, vehicleName } from "@/lib/format";
import { segmentsByLogId, type MileageSegment } from "@/lib/mileage";
import type { OwnFuelLog } from "@/types/database";

const PAGE_SIZE = 10;
const COLUMNS = [
  { key: "filled_on", label: "Date" },
  { key: "odometer_km", label: "Odometer" },
  { key: "litres", label: "Litres" },
  { key: "total_amount", label: "Total" },
] as const;
type SortKey = (typeof COLUMNS)[number]["key"];

const mileageText = (segment?: MileageSegment) => (segment ? `${segment.mileage.toFixed(1)} km/L` : "—");
const costText = (segment?: MileageSegment) => (segment ? formatMoneyPrecise(segment.cost / segment.distanceKm) : "—");
const csvText = (text: string) => `"${text.replace(/"/g, '""')}"`;

export function FuelLogPage() {
  const { selectedVehicle, inScope } = useVehicleSelection();
  const { data: vehicles } = useVehicles();
  const logs = useFuelLogs();
  const remove = useDeleteFuelLog();
  const openForm = useRecordForm();

  const [deleting, setDeleting] = useState<OwnFuelLog | null>(null);
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "filled_on", ascending: false });
  const [page, setPage] = useState(1);

  const scoped = useMemo(() => logs.data?.filter((log) => inScope(log.vehicle_id)) ?? [], [logs.data, inScope]);
  const segments = useMemo(() => segmentsByLogId(scoped), [scoped]);
  const names = useMemo(() => new Map(vehicles?.map((vehicle) => [vehicle.id, vehicleName(vehicle)])), [vehicles]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const compare = (a: OwnFuelLog, b: OwnFuelLog) =>
      sort.key === "filled_on" ? a.filled_on.localeCompare(b.filled_on) || a.odometer_km - b.odometer_km : a[sort.key] - b[sort.key];
    return scoped
      .filter((log) => !query || [log.notes ?? "", String(log.odometer_km), names.get(log.vehicle_id) ?? ""].some((text) => text.toLowerCase().includes(query)))
      .filter((log) => (!from || log.filled_on >= from) && (!to || log.filled_on <= to))
      .sort((a, b) => (sort.ascending ? compare(a, b) : compare(b, a)));
  }, [scoped, names, search, from, to, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const isFiltered = search.trim() !== "" || from !== "" || to !== "";
  const showVehicle = !selectedVehicle && (vehicles?.length ?? 0) > 1;

  const clearFilters = () => {
    setSearch("");
    setFrom("");
    setTo("");
  };

  const exportCsv = () => {
    const lines = filtered.map((log) => {
      const segment = segments.get(log.id);
      return [
        log.filled_on, csvText(names.get(log.vehicle_id) ?? ""), log.odometer_km, log.litres, log.price_per_litre, log.total_amount,
        log.is_full_tank ? "Full" : "Partial", segment?.mileage.toFixed(2) ?? "", segment ? (segment.cost / segment.distanceKm).toFixed(2) : "", csvText(log.notes ?? ""),
      ].join(",");
    });
    const csv = ["Date,Vehicle,Odometer (km),Litres,Price/L,Total,Tank,Mileage (km/L),Cost/km,Notes", ...lines].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "fuel-log.csv" }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Fuel Log"
        description={selectedVehicle ? `Every fill-up for your ${vehicleName(selectedVehicle)}.` : "Every fill-up, with mileage and cost per km."}
        actions={
          <>
            {filtered.length > 0 && <Button variant="outline" onClick={exportCsv}><Download /> Export CSV</Button>}
            <Button onClick={() => openForm({ kind: "fuel" })}><Plus /> Add fuel</Button>
          </>
        }
      />

      {logs.isPending ? <ContentSkeleton /> : !logs.data ? <LoadError error={logs.error} onRetry={logs.refetch} /> : scoped.length === 0 ? (
        <EmptyState icon={Fuel} title="Log your first fill-up" description="Note the odometer, litres and price at the pump. After two full tanks you will see your mileage." actionLabel="Add fuel" onAction={() => openForm({ kind: "fuel" })} />
      ) : (
        <Card>
          <CardContent className="space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input type="search" placeholder="Search notes, vehicle or odometer" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" aria-label="Search fuel entries" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0 space-y-1"><Label htmlFor="fuel-from" className="text-muted-foreground">From</Label><Input id="fuel-from" type="date" value={from} max={to || undefined} onChange={(event) => setFrom(event.target.value)} /></div>
                <div className="min-w-0 space-y-1"><Label htmlFor="fuel-to" className="text-muted-foreground">To</Label><Input id="fuel-to" type="date" value={to} min={from || undefined} onChange={(event) => setTo(event.target.value)} /></div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState icon={SearchX} title="No entries match" description="Try another word or a wider date range." actionLabel="Clear filters" onAction={clearFilters} />
            ) : (
              <>
                <div className="hidden lg:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {COLUMNS.map(({ key, label }) => {
                          const active = sort.key === key;
                          const Arrow = sort.ascending ? ArrowUp : ArrowDown;
                          return (
                            <TableHead key={key} aria-sort={active ? (sort.ascending ? "ascending" : "descending") : undefined}>
                              <button onClick={() => setSort({ key, ascending: active && !sort.ascending })} className="flex items-center gap-1 rounded font-semibold hover:text-foreground">
                                {label} {active && <Arrow className="h-3 w-3" aria-hidden="true" />}
                              </button>
                            </TableHead>
                          );
                        })}
                        <TableHead>Price / L</TableHead>
                        <TableHead>Tank</TableHead>
                        <TableHead>Mileage</TableHead>
                        <TableHead>Cost / km</TableHead>
                        <TableHead><span className="sr-only">Actions</span></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((log) => (
                        <TableRow key={log.id} className="tabular-nums">
                          <TableCell>{formatDate(log.filled_on)}{showVehicle && <span className="block text-xs text-muted-foreground">{names.get(log.vehicle_id)}</span>}</TableCell>
                          <TableCell>{formatKm(log.odometer_km)}</TableCell>
                          <TableCell>{formatNumber(log.litres, 2)} L</TableCell>
                          <TableCell className="font-semibold">{formatMoney(log.total_amount)}</TableCell>
                          <TableCell>{formatMoneyPrecise(log.price_per_litre)}</TableCell>
                          <TableCell><Badge variant={log.is_full_tank ? "success" : "muted"}>{log.is_full_tank ? "Full" : "Partial"}</Badge></TableCell>
                          <TableCell>{mileageText(segments.get(log.id))}</TableCell>
                          <TableCell>{costText(segments.get(log.id))}</TableCell>
                          <TableCell><RowActions log={log} onEdit={() => openForm({ kind: "fuel", log })} onDelete={() => setDeleting(log)} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <ul className="grid gap-3 md:grid-cols-2 lg:hidden">
                  {rows.map((log) => (
                    <li key={log.id} className="rounded-xl border p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold">{formatDate(log.filled_on)}</p>
                          {showVehicle && <p className="truncate text-sm text-muted-foreground">{names.get(log.vehicle_id)}</p>}
                        </div>
                        <p className="font-bold tabular-nums">{formatMoney(log.total_amount)}</p>
                      </div>
                      <dl className="mt-3 grid grid-cols-3 gap-3 text-sm tabular-nums">
                        <div><dt className="text-xs text-muted-foreground">Odometer</dt><dd className="font-medium">{formatKm(log.odometer_km)}</dd></div>
                        <div><dt className="text-xs text-muted-foreground">Litres</dt><dd className="font-medium">{formatNumber(log.litres, 2)} L</dd></div>
                        <div><dt className="text-xs text-muted-foreground">Price / L</dt><dd className="font-medium">{formatMoneyPrecise(log.price_per_litre)}</dd></div>
                        <div><dt className="text-xs text-muted-foreground">Mileage</dt><dd className="font-medium">{mileageText(segments.get(log.id))}</dd></div>
                        <div><dt className="text-xs text-muted-foreground">Cost / km</dt><dd className="font-medium">{costText(segments.get(log.id))}</dd></div>
                        <div><dt className="text-xs text-muted-foreground">Tank</dt><dd className="font-medium">{log.is_full_tank ? "Full" : "Partial"}</dd></div>
                      </dl>
                      <div className="mt-2 flex justify-end border-t pt-2"><RowActions log={log} onEdit={() => openForm({ kind: "fuel", log })} onDelete={() => setDeleting(log)} /></div>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    {filtered.length} {filtered.length === 1 ? "entry" : "entries"}
                    {isFiltered && <> · <button className="font-medium text-link hover:underline" onClick={clearFilters}>Clear filters</button></>}
                  </p>
                  {pages > 1 && (
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</Button>
                      <span className="text-sm tabular-nums">{currentPage} of {pages}</span>
                      <Button variant="outline" size="sm" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Next</Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDelete
        open={deleting !== null}
        title="Delete this fuel entry?"
        description={`The entry from ${formatDate(deleting?.filled_on)} is removed and your mileage is worked out again without it.`}
        actionLabel="Delete entry"
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function RowActions({ log, onEdit, onDelete }: { log: OwnFuelLog; onEdit: () => void; onDelete: () => void }) {
  const date = formatDate(log.filled_on);
  return (
    <div className="flex justify-end gap-1">
      <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Edit entry from ${date}`}><Pencil /></Button>
      <Button variant="ghost" size="icon" className="text-destructive" onClick={onDelete} aria-label={`Delete entry from ${date}`}><Trash2 /></Button>
    </div>
  );
}
