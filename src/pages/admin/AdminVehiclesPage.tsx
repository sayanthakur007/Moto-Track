import { useMemo, useState } from "react";
import { Bike, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { profileName } from "@/features/admin/api";
import { useAdminProfiles, useAdminVehicles } from "@/features/admin/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm } from "@/lib/format";

export function AdminVehiclesPage() {
  const profileQuery = useAdminProfiles();
  const vehicleQuery = useAdminVehicles();
  const { isPending, error, retry } = combineQueries(profileQuery, vehicleQuery);
  const profiles = profileQuery.data;
  const vehicles = vehicleQuery.data;
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const ownerName = useMemo(() => new Map(profiles?.map((p) => [p.id, profileName(p)])), [profiles]);

  const filtered = useMemo(() => {
    let rows = [...(vehicles ?? [])];
    if (type !== "all") rows = rows.filter((v) => v.vehicle_type === type);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter((v) => `${v.brand} ${v.model} ${v.registration_number}`.toLowerCase().includes(q) || (ownerName.get(v.user_id) ?? "").toLowerCase().includes(q));
    }
    return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [vehicles, search, type, ownerName]);

  return (
    <>
      <PageHeader title="Vehicles" description="Every vehicle on MotoTrack and who it belongs to (read-only)." />
      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : (
        <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search brand, model, registration or owner…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" aria-label="Search vehicles" />
        </div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="sm:w-48" aria-label="Filter by type"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="motorcycle">Motorcycle</SelectItem>
            <SelectItem value="scooter">Scooter</SelectItem>
            <SelectItem value="car">Car</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Bike} title="No vehicles found" description="Try a different search or filter." />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border bg-card lg:block">
            <Table>
              <TableHeader><TableRow><TableHead>Vehicle</TableHead><TableHead>Owner</TableHead><TableHead>Type</TableHead><TableHead>Registration</TableHead><TableHead>Odometer</TableHead><TableHead>Purchased</TableHead></TableRow></TableHeader>
              <TableBody>
                {filtered.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.brand} {v.model}</TableCell>
                    <TableCell>{ownerName.get(v.user_id) ?? "—"}</TableCell>
                    <TableCell><Badge variant="muted" className="capitalize">{v.vehicle_type}</Badge></TableCell>
                    <TableCell>{v.registration_number}</TableCell>
                    <TableCell>{formatKm(v.current_odometer_km)}</TableCell>
                    <TableCell>{v.purchase_date ? formatDate(v.purchase_date) : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {filtered.map((v) => (
              <div key={v.id} className="rounded-xl border bg-card p-4">
                <p className="font-semibold">{v.brand} {v.model}</p>
                <p className="text-sm text-muted-foreground">{ownerName.get(v.user_id) ?? "—"} · {v.registration_number}</p>
                <p className="mt-1 text-sm">{formatKm(v.current_odometer_km)}</p>
              </div>
            ))}
          </div>
        </>
      )}
        </>
      )}
    </>
  );
}
