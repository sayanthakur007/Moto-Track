import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CancelButton, FORM_LAYOUT, FormBody, FormDialog, FormDialogStatus, FormFooter, SaveButton } from "@/components/shared/FormDialog";
import { Form, FormControl, FormField, FormHint, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { VehicleSelect } from "@/features/vehicles/components/VehicleSelect";
import { useVehicles } from "@/features/vehicles/hooks";
import { formatKm } from "@/lib/format";
import type { OwnReminder, OwnVehicle, ReminderKind } from "@/types/database";
import { REMINDER_KIND_LABELS, REMINDER_KINDS, REMINDER_TITLES, type ReminderPreset } from "../constants";
import { useCreateReminder, useUpdateReminder } from "../hooks";
import { reminderSchema, type ReminderFormInput, type ReminderFormValues } from "../schemas";

interface ReminderFormProps {
  /** Leave out to add a new reminder. */
  reminder?: OwnReminder;
  /** Starting values from a quick template. */
  preset?: ReminderPreset;
  onClose: () => void;
}

export function ReminderForm({ reminder, preset, onClose }: ReminderFormProps) {
  const vehicles = useVehicles();
  const title = reminder ? "Edit reminder" : "Add reminder";
  if (!vehicles.data) return <FormDialogStatus title={title} error={vehicles.error} onRetry={vehicles.refetch} onClose={onClose} />;
  return <ReminderFields title={title} reminder={reminder} preset={preset} vehicles={vehicles.data} onClose={onClose} />;
}

function ReminderFields({ title, reminder, preset, vehicles, onClose }: ReminderFormProps & { title: string; vehicles: OwnVehicle[] }) {
  const { selectedVehicle } = useVehicleSelection();
  const create = useCreateReminder();
  const update = useUpdateReminder();
  const start = reminder ?? preset;
  const form = useForm<ReminderFormInput, unknown, ReminderFormValues>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      vehicle_id: start?.vehicle_id ?? selectedVehicle?.id ?? vehicles[0]?.id ?? "",
      kind: start?.kind ?? "service",
      title: start?.title ?? REMINDER_TITLES.service,
      due_date: start?.due_date?.slice(0, 10) ?? "",
      due_odometer_km: start?.due_odometer_km ? String(start.due_odometer_km) : "",
    },
  });
  const vehicle = vehicles.find((entry) => entry.id === form.watch("vehicle_id"));

  const changeKind = (kind: ReminderKind) => {
    const current = form.getValues("title").trim();
    const suggested = REMINDER_TITLES[form.getValues("kind")];
    form.setValue("kind", kind, { shouldDirty: true });
    // Never replace a title somebody wrote.
    if (!current || current === suggested) form.setValue("title", REMINDER_TITLES[kind], { shouldDirty: true });
  };

  /** The database needs at least one of the two. */
  const hasTarget = () => {
    const { due_date, due_odometer_km } = form.getValues();
    if (due_date || due_odometer_km.trim()) return true;
    form.setError("due_date", { message: "Set a date, an odometer reading, or both" });
    return false;
  };

  const onSubmit = (values: ReminderFormValues) => {
    if (!hasTarget()) return;
    if (reminder) update.mutate({ id: reminder.id, payload: values }, { onSuccess: onClose });
    else create.mutate({ ...values, is_done: false }, { onSuccess: onClose });
  };

  return (
    <FormDialog title={title} description="Remind me by date, by odometer reading, or whichever comes first." dirty={form.formState.isDirty} onClose={onClose}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, hasTarget)} noValidate className={FORM_LAYOUT}>
          <FormBody>
            <FormField control={form.control} name="vehicle_id" render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1"><FormLabel>Vehicle</FormLabel><VehicleSelect value={field.value} onChange={field.onChange} vehicles={vehicles} /><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="kind" render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1">
                <FormLabel>Type</FormLabel>
                <Select value={field.value} onValueChange={(value) => changeKind(value as ReminderKind)}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>{REMINDER_KINDS.map((kind) => <SelectItem key={kind} value={kind}>{REMINDER_KIND_LABELS[kind]}</SelectItem>)}</SelectContent>
                </Select>
                <FormHint />
              </FormItem>
            )} />
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="due_date" render={({ field }) => (
              <FormItem><FormLabel>On this date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="due_odometer_km" render={({ field }) => (
              <FormItem>
                <FormLabel>At this odometer (km)</FormLabel>
                <FormControl><NumberInput whole {...field} onChange={(text) => { field.onChange(text); form.clearErrors("due_date"); }} /></FormControl>
                <FormHint>{vehicle && (vehicle.current_odometer_km > 0 ? `Now: ${formatKm(vehicle.current_odometer_km)}` : "Add the current odometer to this vehicle to count down.")}</FormHint>
              </FormItem>
            )} />
          </FormBody>
          <FormFooter>
            <CancelButton onClick={onClose} />
            <SaveButton saving={create.isPending || update.isPending}>{reminder ? "Save changes" : "Save reminder"}</SaveButton>
          </FormFooter>
        </form>
      </Form>
    </FormDialog>
  );
}
