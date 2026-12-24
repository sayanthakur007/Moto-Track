import { useMemo, useState } from "react";
import { FileText, Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { ConfirmDelete } from "@/components/shared/ConfirmDelete";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { getInvoiceSignedUrl } from "@/features/service/api";
import { useDeleteServiceRecord, useServiceRecords } from "@/features/service/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { formatDate, formatKm, formatMoney, vehicleName } from "@/lib/format";
import { notifyFailure } from "@/lib/notify";
import type { OwnServiceRecord } from "@/types/database";

/** The tab opens on the click itself, because Safari blocks windows opened after a request. */
async function openInvoice(path: string) {
  const tab = window.open("", "_blank");
  try {
    const url = await getInvoiceSignedUrl(path);
    if (tab) tab.location.href = url;
    else window.location.href = url;
  } catch (error) {
    tab?.close();
    notifyFailure("The bill could not be opened")(error);
  }
}

export function ServiceRecordsPage() {
  const { selectedVehicle, inScope } = useVehicleSelection();
  const { data: vehicles } = useVehicles();
  const records = useServiceRecords();
  const remove = useDeleteServiceRecord();
  const openForm = useRecordForm();
  const [deleting, setDeleting] = useState<OwnServiceRecord | null>(null);

  const scoped = useMemo(() => records.data?.filter((record) => inScope(record.vehicle_id)) ?? [], [records.data, inScope]);

  return (
    <>
      <PageHeader
        title="Service Records"
        description={selectedVehicle ? `Work done on your ${vehicleName(selectedVehicle)}.` : "Work done on your vehicles, with costs and bills."}
        actions={<Button onClick={() => openForm({ kind: "service" })}><Plus /> Add service</Button>}
      />

      {records.isPending ? <ContentSkeleton /> : !records.data ? <LoadError error={records.error} onRetry={records.refetch} /> : scoped.length === 0 ? (
        <EmptyState icon={Wrench} title="Record your first service" description="Keep the date, the work, the parts and the bill together, ready for a warranty claim or a sale." actionLabel="Add service" onAction={() => openForm({ kind: "service" })} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {scoped.map((record) => (
            <li key={record.id}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-semibold">{record.category}</h2>
                      <p className="text-sm text-muted-foreground">{formatDate(record.serviced_on)}{!selectedVehicle && `, ${vehicleName(vehicles?.find((vehicle) => vehicle.id === record.vehicle_id))}`}</p>
                    </div>
                    <Badge variant="secondary" className="tabular-nums">{formatMoney(record.total_cost)}</Badge>
                  </div>
                  <dl className="grid grid-cols-3 divide-x rounded-xl border text-center tabular-nums">
                    <div className="p-2.5"><dt className="text-xs text-muted-foreground">Odometer</dt><dd className="text-sm font-bold">{formatKm(record.odometer_km)}</dd></div>
                    <div className="p-2.5"><dt className="text-xs text-muted-foreground">Labour</dt><dd className="text-sm font-bold">{formatMoney(record.labour_cost)}</dd></div>
                    <div className="p-2.5"><dt className="text-xs text-muted-foreground">Parts</dt><dd className="text-sm font-bold">{formatMoney(record.parts_cost)}</dd></div>
                  </dl>
                  {(record.work_performed || record.service_centre || record.notes) && (
                    <div className="space-y-1 break-words text-sm">
                      {record.work_performed && <p>{record.work_performed}</p>}
                      {record.service_centre && <p className="text-muted-foreground">{record.service_centre}</p>}
                      {record.notes && <p className="text-muted-foreground">{record.notes}</p>}
                    </div>
                  )}
                  <div className="mt-auto flex gap-2">
                    {record.invoice_path && <Button variant="outline" className="flex-1" onClick={() => openInvoice(record.invoice_path!)}><FileText /> View bill</Button>}
                    <Button variant="outline" className="flex-1" onClick={() => openForm({ kind: "service", record })}><Pencil /> Edit</Button>
                    <Button variant="outline" size="icon" className="text-destructive" onClick={() => setDeleting(record)} aria-label={`Delete ${record.category} from ${formatDate(record.serviced_on)}`}><Trash2 /></Button>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDelete
        open={deleting !== null}
        title="Delete this service record?"
        description="The record and its list of replaced parts are removed. This cannot be undone."
        actionLabel="Delete record"
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
