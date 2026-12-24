import { useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Gauge, TriangleAlert } from "lucide-react";
import { CancelButton, FORM_LAYOUT, FormBody, FormDialog, FormDialogStatus, FormFooter, SaveButton } from "@/components/shared/FormDialog";
import { Form, FormControl, FormField, FormHint, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Switch } from "@/components/ui/switch";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { VehicleSelect } from "@/features/vehicles/components/VehicleSelect";
import { useVehicles } from "@/features/vehicles/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatKm, todayISO } from "@/lib/format";
import { parseNumber, toFieldText } from "@/lib/numbers";
import type { OwnFuelLog, OwnVehicle } from "@/types/database";
import { findOdometerConflict, isUnusualMileage, lastFuelPrice, mileageWith } from "../checks";
import { useCreateFuelLog, useFuelLogs, useUpdateFuelLog } from "../hooks";
import { fuelLogSchema, type FuelFormInput, type FuelFormValues } from "../schemas";

const COST_FIELDS = ["litres", "price_per_litre", "total_amount"] as const;
type CostField = (typeof COST_FIELDS)[number];

const wholeDigits = (value: number) => String(Math.trunc(value)).length;

interface FuelFormProps {
  /** Leave out to add a new entry. */
  log?: OwnFuelLog;
  onClose: () => void;
}

export function FuelForm({ log, onClose }: FuelFormProps) {
  const vehicles = useVehicles();
  const logs = useFuelLogs();
  const title = log ? "Edit fuel entry" : "Add fuel";
  if (!vehicles.data || !logs.data) {
    const { error, retry } = combineQueries(vehicles, logs);
    return <FormDialogStatus title={title} error={error} onRetry={retry} onClose={onClose} />;
  }
  return <FuelFields title={title} log={log} logs={logs.data} vehicles={vehicles.data} onClose={onClose} />;
}

function FuelFields({ title, log, logs, vehicles, onClose }: FuelFormProps & { title: string; logs: OwnFuelLog[]; vehicles: OwnVehicle[] }) {
  const { selectedVehicle } = useVehicleSelection();
  const create = useCreateFuelLog();
  const update = useUpdateFuelLog();

  const priceFor = (vehicleId: string) => {
    const price = lastFuelPrice(logs, vehicleId);
    return price ? toFieldText(price) : "";
  };
  // The vehicle in the header, otherwise the one filled up most recently.
  const firstVehicle = selectedVehicle?.id ?? logs[0]?.vehicle_id ?? vehicles[0]?.id ?? "";

  const form = useForm<FuelFormInput, unknown, FuelFormValues>({
    resolver: zodResolver(fuelLogSchema),
    defaultValues: {
      vehicle_id: log?.vehicle_id ?? firstVehicle,
      filled_on: log?.filled_on.slice(0, 10) ?? todayISO(),
      odometer_km: log ? String(log.odometer_km) : "",
      litres: log ? String(log.litres) : "",
      price_per_litre: log ? String(log.price_per_litre) : priceFor(firstVehicle),
      total_amount: log ? String(log.total_amount) : "",
      is_full_tank: log?.is_full_tank ?? true,
      notes: log?.notes ?? "",
    },
  });
  const { vehicle_id: vehicleId, filled_on: filledOn, is_full_tank: isFull, ...typed } = form.watch();
  const others = useMemo(() => logs.filter((entry) => entry.vehicle_id === vehicleId && entry.id !== log?.id), [logs, vehicleId, log]);

  // The two cost fields touched last are trusted, and the third is worked out from them.
  const trusted = useRef<CostField[]>(log ? ["price_per_litre", "litres"] : form.getValues("price_per_litre") ? ["price_per_litre"] : []);
  const changeCost = (field: CostField, text: string) => {
    const options = { shouldDirty: true, shouldValidate: form.formState.isSubmitted };
    form.setValue(field, text, options);
    trusted.current = [...trusted.current.filter((name) => name !== field), field].slice(-2);
    if (trusted.current.length < 2) return;
    const [litres, price, total] = form.getValues([...COST_FIELDS]).map(parseNumber);
    const derived = COST_FIELDS.find((name) => !trusted.current.includes(name))!;
    const result = { litres: total / price, price_per_litre: total / litres, total_amount: litres * price }[derived];
    if (Number.isFinite(result) && result > 0) form.setValue(derived, toFieldText(result), options);
  };

  const changeVehicle = (id: string) => {
    form.setValue("vehicle_id", id, { shouldDirty: true });
    if (!log && !form.getFieldState("price_per_litre").isDirty) form.setValue("price_per_litre", priceFor(id));
  };

  const odometer = parseNumber(typed.odometer_km);
  const litres = parseNumber(typed.litres);
  const lastReading = Math.max(0, ...others.map((entry) => entry.odometer_km), vehicles.find((v) => v.id === vehicleId)?.current_odometer_km ?? 0);
  // Wait until the reading is as long as the last one, so half-typed numbers are not called wrong.
  const conflict = odometer > 0 && wholeDigits(odometer) >= wholeDigits(lastReading) ? findOdometerConflict(others, filledOn, odometer) : null;
  const mileage = isFull && !conflict && odometer > 0 && litres > 0
    ? mileageWith(others, { id: log?.id ?? "new", vehicle_id: vehicleId, filled_on: filledOn, odometer_km: odometer, litres, total_amount: 0, is_full_tank: true })
    : null;

  const onSubmit = (values: FuelFormValues) => {
    const problem = findOdometerConflict(others, values.filled_on, values.odometer_km);
    if (problem) {
      form.setError("odometer_km", { message: problem }, { shouldFocus: true });
      return;
    }
    if (log) update.mutate({ id: log.id, payload: values }, { onSuccess: onClose });
    else create.mutate(values, { onSuccess: onClose });
  };

  return (
    <FormDialog title={title} description="Fill in any two of litres, price and total." dirty={form.formState.isDirty} onClose={onClose}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={FORM_LAYOUT}>
          <FormBody>
            <FormField control={form.control} name="vehicle_id" render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1"><FormLabel>Vehicle</FormLabel><VehicleSelect value={field.value} onChange={changeVehicle} vehicles={vehicles} /><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="filled_on" render={({ field }) => (
              <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" max={todayISO()} {...field} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="odometer_km" render={({ field }) => (
              <FormItem>
                <FormLabel>Odometer (km)</FormLabel>
                <FormControl><NumberInput whole {...field} /></FormControl>
                <FormHint>{conflict ? <span className="font-medium text-destructive">{conflict}</span> : lastReading > 0 && `Last: ${formatKm(lastReading)}`}</FormHint>
              </FormItem>
            )} />
            <FormField control={form.control} name="litres" render={({ field }) => (
              <FormItem><FormLabel>Litres</FormLabel><FormControl><NumberInput {...field} onChange={(text) => changeCost("litres", text)} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="price_per_litre" render={({ field }) => (
              <FormItem><FormLabel>Price per litre (₹)</FormLabel><FormControl><NumberInput {...field} onChange={(text) => changeCost("price_per_litre", text)} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="total_amount" render={({ field }) => (
              <FormItem><FormLabel>Total (₹)</FormLabel><FormControl><NumberInput {...field} onChange={(text) => changeCost("total_amount", text)} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="is_full_tank" render={({ field }) => (
              <FormItem>
                <FormLabel>Filled to the top</FormLabel>
                <div className="flex h-11 items-center gap-3 sm:h-10">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <span className="text-sm text-muted-foreground">{field.value ? "Full tank" : "Partial fill"}</span>
                </div>
              </FormItem>
            )} />
            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1"><FormLabel>Notes (optional)</FormLabel><FormControl><Input autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
            )} />
            <MileageNote mileage={mileage} isFull={isFull} />
          </FormBody>
          <FormFooter>
            <CancelButton onClick={onClose} />
            <SaveButton saving={create.isPending || update.isPending}>{log ? "Save changes" : "Save fuel entry"}</SaveButton>
          </FormFooter>
        </form>
      </Form>
    </FormDialog>
  );
}

function MileageNote({ mileage, isFull }: { mileage: number | null; isFull: boolean }) {
  const unusual = mileage !== null && isUnusualMileage(mileage);
  const Icon = unusual ? TriangleAlert : Gauge;
  const text = mileage === null
    ? isFull ? "Your mileage shows here once there are two full tanks to compare." : "Partial fills count towards the next full tank."
    : unusual ? `That works out to ${mileage.toFixed(1)} km/L, which is unusual. Check the odometer and litres.` : `${mileage.toFixed(1)} km/L since your last full tank.`;
  return (
    <p role="status" className={`col-span-2 flex gap-2 text-sm ${unusual ? "font-medium text-warning" : mileage === null ? "text-muted-foreground" : "font-medium text-success"}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
}
