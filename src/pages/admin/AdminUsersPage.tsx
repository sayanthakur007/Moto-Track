import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Search, SearchX } from "lucide-react";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { profileName, type AdminProfile } from "@/features/admin/api";
import { useAdminExpenses, useAdminFuelLogs, useAdminProfiles, useAdminServiceRecords, useAdminVehicles } from "@/features/admin/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm, formatMoney, vehicleName } from "@/lib/format";

const COLUMNS = [
  { key: "name", label: "Name" },
  { key: "joined", label: "Joined" },
  { key: "vehicles", label: "Vehicles" },
] as const;
type SortKey = (typeof COLUMNS)[number]["key"];

const RoleBadge = ({ role }: { role: AdminProfile["role"] }) => <Badge variant={role === "admin" ? "destructive" : "muted"} className="capitalize">{role}</Badge>;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function AdminUsersPage() {
  const profiles = useAdminProfiles();
  const vehicles = useAdminVehicles();
  const { isPending, error, retry } = combineQueries(profiles, vehicles);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "joined", ascending: false });
  const [selected, setSelected] = useState<AdminProfile | null>(null);

  const vehicleCount = useMemo(() => {
    const counts = new Map<string, number>();
    vehicles.data?.forEach((vehicle) => counts.set(vehicle.user_id, (counts.get(vehicle.user_id) ?? 0) + 1));
    return counts;
  }, [vehicles.data]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const count = (profile: AdminProfile) => vehicleCount.get(profile.id) ?? 0;
    const compare: Record<SortKey, (a: AdminProfile, b: AdminProfile) => number> = {
      name: (a, b) => profileName(a).localeCompare(profileName(b)),
      joined: (a, b) => a.created_at.localeCompare(b.created_at),
      vehicles: (a, b) => count(a) - count(b),
    };
    return (profiles.data ?? [])
      .filter((profile) => !query || profileName(profile).toLowerCase().includes(query) || profile.id.includes(query))
      .sort((a, b) => compare[sort.key](a, b) * (sort.ascending ? 1 : -1));
  }, [profiles.data, vehicleCount, search, sort]);

  return (
    <>
      <PageHeader title="Users" description="Everyone with an account (read-only)." />
      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : (
        <>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input type="search" placeholder="Search name or user ID" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" aria-label="Search users" />
          </div>

          {rows.length === 0 ? <EmptyState icon={SearchX} title="No users match" description="Try another name or ID." actionLabel="Clear search" onAction={() => setSearch("")} /> : (
            <>
              <div className="hidden overflow-hidden rounded-xl border bg-card lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {COLUMNS.map(({ key, label }) => {
                        const active = sort.key === key;
                        const Arrow = sort.ascending ? ArrowUp : ArrowDown;
                        return (
                          <TableHead key={key} aria-sort={active ? (sort.ascending ? "ascending" : "descending") : undefined}>
                            <button onClick={() => setSort({ key, ascending: active && !sort.ascending })} className="flex items-center gap-1 rounded font-semibold hover:text-foreground">{label} {active && <Arrow className="h-3 w-3" aria-hidden="true" />}</button>
                          </TableHead>
                        );
                      })}
                      <TableHead>Role</TableHead>
                      <TableHead>User ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((profile) => (
                      <TableRow key={profile.id}>
                        <TableCell className="max-w-60"><button onClick={() => setSelected(profile)} className="max-w-full truncate rounded font-medium text-link hover:underline">{profileName(profile)}</button></TableCell>
                        <TableCell>{formatDate(profile.created_at)}</TableCell>
                        <TableCell className="tabular-nums">{vehicleCount.get(profile.id) ?? 0}</TableCell>
                        <TableCell><RoleBadge role={profile.role} /></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{profile.id}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
                {rows.map((profile) => (
                  <li key={profile.id}>
                    <button onClick={() => setSelected(profile)} className="flex w-full items-center justify-between gap-3 rounded-xl border bg-card p-4 text-left">
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{profileName(profile)}</span>
                        <span className="block text-sm text-muted-foreground">Joined {formatDate(profile.created_at)}, {vehicleCount.get(profile.id) ?? 0} vehicles</span>
                      </span>
                      <RoleBadge role={profile.role} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="no-scrollbar">{selected && <UserDetail profile={selected} />}</SheetContent>
      </Sheet>
    </>
  );
}

function UserDetail({ profile }: { profile: AdminProfile }) {
  const vehicles = useAdminVehicles();
  const fuelLogs = useAdminFuelLogs();
  const serviceRecords = useAdminServiceRecords();
  const expenses = useAdminExpenses();
  const { isPending, error, retry } = combineQueries(vehicles, fuelLogs, serviceRecords, expenses);
  const own = <Row extends { user_id: string }>(rows: Row[] | undefined) => rows?.filter((row) => row.user_id === profile.id) ?? [];

  const totals = [
    { label: "Fuel", amount: sum(own(fuelLogs.data).map((log) => log.total_amount)) },
    { label: "Service", amount: sum(own(serviceRecords.data).map((record) => record.total_cost)) },
    { label: "Other", amount: sum(own(expenses.data).map((expense) => expense.amount)) },
  ];

  return (
    <>
      <SheetHeader className="pr-8">
        <SheetTitle className="break-words">{profileName(profile)}</SheetTitle>
        <SheetDescription>Joined {formatDate(profile.created_at)}. Read-only, to match the database rules.</SheetDescription>
      </SheetHeader>
      <div className="mt-6">
        {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : (
          <div className="space-y-6">
            <section>
              <h3 className="font-semibold">Tracked spend</h3>
              <dl className="mt-2 divide-y tabular-nums">
                {[...totals, { label: "Total", amount: sum(totals.map((entry) => entry.amount)) }].map(({ label, amount }) => (
                  <div key={label} className="flex justify-between py-2 text-sm last:font-bold"><dt>{label}</dt><dd>{formatMoney(amount)}</dd></div>
                ))}
              </dl>
            </section>
            <section>
              <h3 className="font-semibold">Vehicles</h3>
              {own(vehicles.data).length === 0 ? <p className="mt-2 text-sm text-muted-foreground">None added yet.</p> : (
                <ul className="mt-2 space-y-2">
                  {own(vehicles.data).map((vehicle) => (
                    <li key={vehicle.id} className="rounded-xl border bg-card p-3">
                      <p className="font-medium">{vehicleName(vehicle)}</p>
                      <p className="text-sm text-muted-foreground">{vehicle.registration_number}, {formatKm(vehicle.current_odometer_km)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </>
  );
}
