import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { Bell, CheckCircle2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { ConfirmDelete } from "@/components/shared/ConfirmDelete";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRecordForm } from "@/contexts/RecordFormContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { ReminderStatusBadge } from "@/features/reminders/components/ReminderStatusBadge";
import type { ReminderPreset } from "@/features/reminders/constants";
import { useDeleteReminder, useMarkReminder, useReminders } from "@/features/reminders/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm, vehicleName } from "@/lib/format";
import { getReminderStatus, type ReminderStatusInfo } from "@/lib/reminders";
import type { OwnReminder } from "@/types/database";

const TEMPLATES: (Pick<ReminderPreset, "title" | "kind"> & { hint: string; days?: number; km?: number })[] = [
  { title: "Insurance renewal", kind: "insurance", hint: "in a year", days: 365 },
  { title: "PUC expiry", kind: "puc", hint: "in 6 months", days: 180 },
  { title: "Engine oil change", kind: "oil", hint: "every 3,000 km", km: 3000 },
];

type Item = { reminder: OwnReminder; info: ReminderStatusInfo };

export function RemindersPage() {
  const { selectedVehicle, inScope } = useVehicleSelection();
  const vehicles = useVehicles();
  const reminders = useReminders();
  const { isPending, error, retry } = combineQueries(vehicles, reminders);
  const remove = useDeleteReminder();
  const openForm = useRecordForm();
  const [deleting, setDeleting] = useState<OwnReminder | null>(null);

  const items = useMemo<Item[]>(() => {
    const odometers = new Map(vehicles.data?.map((vehicle) => [vehicle.id, vehicle.current_odometer_km]));
    return (reminders.data ?? [])
      .filter((reminder) => inScope(reminder.vehicle_id))
      .map((reminder) => ({ reminder, info: getReminderStatus(reminder, odometers.get(reminder.vehicle_id) ?? 0) }));
  }, [reminders.data, vehicles.data, inScope]);

  const tabs = [
    { value: "active", label: "Active", items: items.filter(({ info }) => info.status !== "done"), empty: "Everything is done. Add a reminder when the next one comes up." },
    { value: "overdue", label: "Overdue", items: items.filter(({ info }) => info.status === "overdue"), empty: "Nothing is overdue." },
    { value: "done", label: "Completed", items: items.filter(({ info }) => info.status === "done"), empty: "Reminders you mark as done move here." },
  ];

  const useTemplate = ({ title, kind, days, km }: (typeof TEMPLATES)[number]) => {
    const vehicle = selectedVehicle ?? vehicles.data?.[0];
    openForm({
      kind: "reminder",
      preset: {
        vehicle_id: vehicle?.id,
        title,
        kind,
        due_date: days ? format(addDays(new Date(), days), "yyyy-MM-dd") : undefined,
        due_odometer_km: km ? (vehicle?.current_odometer_km ?? 0) + km : undefined,
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Reminders"
        description={selectedVehicle ? `What is coming up for your ${vehicleName(selectedVehicle)}.` : "What is coming up, by date or odometer."}
        actions={<Button onClick={() => openForm({ kind: "reminder" })}><Plus /> Add reminder</Button>}
      />

      <Card>
        <CardContent>
          <h2 className="font-semibold">Quick templates</h2>
          <p className="text-sm text-muted-foreground">Opens a reminder with the details filled in, ready to adjust.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {TEMPLATES.map((template) => (
              <Button key={template.title} variant="outline" onClick={() => useTemplate(template)}>
                {template.title} <span className="font-normal text-muted-foreground">{template.hint}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : items.length === 0 ? (
        <EmptyState icon={Bell} title="Set your first reminder" description="Get a heads-up before insurance, PUC or an oil change is due. The bell shows how many need attention." actionLabel="Add reminder" onAction={() => openForm({ kind: "reminder" })} />
      ) : (
        <Tabs defaultValue="active">
          <TabsList>
            {tabs.map((tab) => <TabsTrigger key={tab.value} value={tab.value}>{tab.label} ({tab.items.length})</TabsTrigger>)}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value} className="mt-4">
              {tab.items.length === 0 ? <p className="rounded-xl border border-dashed bg-card px-6 py-10 text-center text-sm text-muted-foreground">{tab.empty}</p> : (
                <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {tab.items.map(({ reminder, info }) => (
                    <li key={reminder.id}>
                      <ReminderCard
                        reminder={reminder}
                        info={info}
                        vehicle={selectedVehicle ? null : vehicleName(vehicles.data?.find((vehicle) => vehicle.id === reminder.vehicle_id))}
                        onEdit={() => openForm({ kind: "reminder", reminder })}
                        onDelete={() => setDeleting(reminder)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      <ConfirmDelete
        open={deleting !== null}
        title="Delete this reminder?"
        description={`“${deleting?.title}” is removed. To keep it in your history, mark it as done instead.`}
        actionLabel="Delete reminder"
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function ReminderCard({ reminder, info, vehicle, onEdit, onDelete }: Item & { vehicle: string | null; onEdit: () => void; onDelete: () => void }) {
  const mark = useMarkReminder();
  const due = [reminder.due_date && formatDate(reminder.due_date), reminder.due_odometer_km !== null && formatKm(reminder.due_odometer_km)].filter(Boolean).join(" or ");
  return (
    <Card className={info.status === "overdue" ? "h-full border-destructive/50" : "h-full"}>
      <CardContent className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="break-words font-semibold">{reminder.title}</h3>
            {vehicle && <p className="truncate text-sm text-muted-foreground">{vehicle}</p>}
          </div>
          <ReminderStatusBadge status={info.status} />
        </div>
        <div>
          {info.status !== "done" && <p className="font-medium">{info.label}</p>}
          <p className="text-sm text-muted-foreground">Due {due}</p>
        </div>
        <div className="mt-auto flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => mark.mutate({ id: reminder.id, isDone: !reminder.is_done })}>
            {reminder.is_done ? <><RotateCcw /> Make active</> : <><CheckCircle2 /> Mark done</>}
          </Button>
          <Button variant="outline" size="icon" onClick={onEdit} aria-label={`Edit ${reminder.title}`}><Pencil /></Button>
          <Button variant="outline" size="icon" className="text-destructive" onClick={onDelete} aria-label={`Delete ${reminder.title}`}><Trash2 /></Button>
        </div>
      </CardContent>
    </Card>
  );
}
