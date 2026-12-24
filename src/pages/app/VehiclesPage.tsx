import { useState } from "react";
import { Bike, Car, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmDelete } from "@/components/shared/ConfirmDelete";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useFuelLogs } from "@/features/fuel/hooks";
import { useServiceRecords } from "@/features/service/hooks";
import { usePrefetchVehicleModels } from "@/features/vehicle-models/hooks";
import { VEHICLE_TYPE_LABELS } from "@/features/vehicles/constants";
import { useDeleteVehicle, useVehicles } from "@/features/vehicles/hooks";
import { formatDate, formatKm, vehicleName } from "@/lib/format";
import type { OwnVehicle } from "@/types/database";

export function VehiclesPage() {
  const vehicles = useVehicles();
  const { data: fuelLogs } = useFuelLogs();
  const { data: serviceRecords } = useServiceRecords();
  const remove = useDeleteVehicle();
  const openForm = useRecordForm();
  const [deleting, setDeleting] = useState<OwnVehicle | null>(null);
  usePrefetchVehicleModels();

  const count = (records: { vehicle_id: string }[] | undefined, id: string) => records?.filter((record) => record.vehicle_id === id).length ?? "…";

  return (
    <>
      <PageHeader title="Vehicles" description="The motorcycles, scooters and cars you keep records for." actions={<Button onClick={() => openForm({ kind: "vehicle" })}><Plus /> Add vehicle</Button>} />

      {vehicles.isPending ? <ContentSkeleton /> : !vehicles.data ? <LoadError error={vehicles.error} onRetry={vehicles.refetch} /> : vehicles.data.length === 0 ? (
        <EmptyState icon={Bike} title="Add your first vehicle" description="Fuel, services, expenses and reminders all belong to a vehicle. It takes about a minute." actionLabel="Add vehicle" onAction={() => openForm({ kind: "vehicle" })} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {vehicles.data.map((vehicle) => {
            const Icon = vehicle.vehicle_type === "car" ? Car : Bike;
            return (
              <li key={vehicle.id}>
                <Card className="h-full">
                  <CardContent className="flex h-full flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-6 w-6" aria-hidden="true" /></div>
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-semibold">{vehicleName(vehicle)}</h2>
                        <p className="text-sm text-muted-foreground">{VEHICLE_TYPE_LABELS[vehicle.vehicle_type]}{vehicle.purchase_date && `, bought ${formatDate(vehicle.purchase_date)}`}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="self-start tracking-wide">{vehicle.registration_number}</Badge>
                    <dl className="grid grid-cols-3 divide-x rounded-xl border text-center">
                      <div className="p-2.5"><dt className="text-xs text-muted-foreground">Odometer</dt><dd className="font-bold tabular-nums">{formatKm(vehicle.current_odometer_km)}</dd></div>
                      <div className="p-2.5"><dt className="text-xs text-muted-foreground">Fill-ups</dt><dd className="font-bold tabular-nums">{count(fuelLogs, vehicle.id)}</dd></div>
                      <div className="p-2.5"><dt className="text-xs text-muted-foreground">Services</dt><dd className="font-bold tabular-nums">{count(serviceRecords, vehicle.id)}</dd></div>
                    </dl>
                    <div className="mt-auto flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => openForm({ kind: "vehicle", vehicle })}><Pencil /> Edit</Button>
                      <Button variant="outline" size="icon" className="text-destructive" onClick={() => setDeleting(vehicle)} aria-label={`Delete ${vehicleName(vehicle)}`}><Trash2 /></Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDelete
        open={deleting !== null}
        title={`Delete ${vehicleName(deleting)}?`}
        description="Its fuel entries, service records, expenses and reminders are deleted with it. This cannot be undone."
        actionLabel="Delete vehicle"
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
