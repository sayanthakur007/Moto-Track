import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Combobox } from "@/components/shared/Combobox";
import { CancelButton, FORM_LAYOUT, FormBody, FormDialog, FormFooter, SaveButton } from "@/components/shared/FormDialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormHint, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useVehicleModels } from "@/features/vehicle-models/hooks";
import { todayISO } from "@/lib/format";
import type { OwnVehicle } from "@/types/database";
import { VEHICLE_TYPES, VEHICLE_TYPE_LABELS } from "../constants";
import { useCreateVehicle, useUpdateVehicle } from "../hooks";
import { vehicleSchema, type VehicleFormInput, type VehicleFormValues } from "../schemas";

interface VehicleFormProps {
  vehicle?: OwnVehicle;
  /** Opened because another record needs a vehicle to belong to. */
  neededFirst?: boolean;
  onSaved: () => void;
  onClose: () => void;
}

export function VehicleForm({ vehicle, neededFirst = false, onSaved, onClose }: VehicleFormProps) {
  const models = useVehicleModels();
  const create = useCreateVehicle();
  const update = useUpdateVehicle();
  const [manualChoice, setManualChoice] = useState<boolean | null>(null);

  const form = useForm<VehicleFormInput, unknown, VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      brand: vehicle?.brand ?? "",
      model: vehicle?.model ?? "",
      vehicle_type: vehicle?.vehicle_type ?? "motorcycle",
      registration_number: vehicle?.registration_number ?? "",
      current_odometer_km: vehicle?.current_odometer_km ? String(vehicle.current_odometer_km) : "",
      purchase_date: vehicle?.purchase_date ?? "",
    },
  });
  const [brand, model, type] = form.watch(["brand", "model", "vehicle_type"]);

  const brandOptions = useMemo(
    () => [...new Set(models.data?.map((entry) => entry.brand))].map((name) => ({ value: name, label: name })),
    [models.data]
  );
  const brandModels = useMemo(() => models.data?.filter((entry) => entry.brand === brand) ?? [], [models.data, brand]);
  const pickedModel = brandModels.find((entry) => entry.model === model && entry.vehicle_type === type);

  const listMissing = models.isError || models.data?.length === 0;
  const listed = models.data?.some((entry) => entry.brand === vehicle?.brand && entry.model === vehicle?.model);
  const manual = listMissing || (manualChoice ?? (vehicle !== undefined && listed === false));

  const setField = (name: "brand" | "model" | "vehicle_type", value: string) =>
    form.setValue(name, value, { shouldDirty: true, shouldValidate: form.formState.isSubmitted });

  const enterManually = (name: "brand" | "model", typed: string) => {
    setField(name, typed);
    if (name === "brand") setField("model", "");
    setManualChoice(true);
    // The text fields only exist after the next render.
    window.setTimeout(() => form.setFocus(name === "brand" && typed ? "model" : name), 50);
  };

  const pickFromList = () => {
    setField("brand", "");
    setField("model", "");
    setManualChoice(false);
  };

  const onSubmit = (values: VehicleFormValues) => {
    if (vehicle) update.mutate({ id: vehicle.id, payload: values }, { onSuccess: onSaved });
    else create.mutate(values, { onSuccess: onSaved });
  };

  return (
    <FormDialog
      title={vehicle ? "Edit vehicle" : "Add vehicle"}
      description={neededFirst ? "Records belong to a vehicle, so add yours first." : "Choose the brand and model, then add the registration number."}
      dirty={form.formState.isDirty}
      onClose={onClose}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={FORM_LAYOUT}>
          <FormBody>
            {manual ? (
              <>
                <FormField control={form.control} name="brand" render={({ field }) => (
                  <FormItem><FormLabel>Brand</FormLabel><FormControl><Input autoComplete="off" autoCapitalize="words" {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <FormField control={form.control} name="model" render={({ field }) => (
                  <FormItem><FormLabel>Model</FormLabel><FormControl><Input autoComplete="off" autoCapitalize="words" {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <FormField control={form.control} name="vehicle_type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>{VEHICLE_TYPES.map((option) => <SelectItem key={option} value={option}>{VEHICLE_TYPE_LABELS[option]}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormHint />
                  </FormItem>
                )} />
              </>
            ) : (
              <>
                <FormField control={form.control} name="brand" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Combobox
                        ref={field.ref}
                        value={field.value}
                        selectedLabel={field.value}
                        options={brandOptions}
                        disabled={models.isPending}
                        placeholder={models.isPending ? "Loading…" : "Choose brand"}
                        searchPlaceholder="Search brands"
                        emptyText="No brand matches."
                        onSelect={(name) => {
                          if (name === field.value) return;
                          setField("brand", name);
                          setField("model", "");
                        }}
                        onOther={(typed) => enterManually("brand", typed)}
                      />
                    </FormControl>
                    <FormHint />
                  </FormItem>
                )} />
                <FormField control={form.control} name="model" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <FormControl>
                      <Combobox
                        ref={field.ref}
                        value={pickedModel?.id ?? ""}
                        selectedLabel={field.value}
                        options={brandModels.map((entry) => ({ value: entry.id, label: entry.model, hint: VEHICLE_TYPE_LABELS[entry.vehicle_type] }))}
                        disabled={!brand}
                        placeholder={brand ? "Choose model" : "Brand first"}
                        searchPlaceholder={`Search ${brand} models`}
                        emptyText="No model matches."
                        onSelect={(id) => {
                          const picked = brandModels.find((entry) => entry.id === id);
                          if (!picked) return;
                          setField("model", picked.model);
                          setField("vehicle_type", picked.vehicle_type);
                        }}
                        onOther={(typed) => enterManually("model", typed)}
                      />
                    </FormControl>
                    <FormHint>{field.value && `Type: ${VEHICLE_TYPE_LABELS[type]}`}</FormHint>
                  </FormItem>
                )} />
              </>
            )}

            <FormField control={form.control} name="registration_number" render={({ field }) => (
              <FormItem className={manual ? undefined : "col-span-2"}>
                <FormLabel>Registration number</FormLabel>
                {/* Shown in capitals here, saved in capitals by the schema. */}
                <FormControl><Input className="uppercase" autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false} {...field} /></FormControl>
                <FormHint>{!manual && "For example KA 05 AB 1234"}</FormHint>
              </FormItem>
            )} />

            {manual && (
              <div className="col-span-2 -mt-1 text-sm text-muted-foreground">
                {listMissing ? "The vehicle list is not available right now, so type the details in." : (
                  <Button type="button" variant="link" className="h-auto p-0 text-link" onClick={pickFromList}>Choose from the list instead</Button>
                )}
              </div>
            )}

            <fieldset className="col-span-2 grid grid-cols-2 items-start gap-x-3 gap-y-3 rounded-xl border bg-card p-4 sm:gap-x-5">
              <legend className="sr-only">Optional details</legend>
              <div className="col-span-2 text-sm">
                <p className="font-semibold">Optional</p>
                <p className="text-muted-foreground">With the odometer filled in, reminders can count down by distance too.</p>
              </div>
              <FormField control={form.control} name="current_odometer_km" render={({ field }) => (
                <FormItem><FormLabel>Odometer now (km)</FormLabel><FormControl><NumberInput whole {...field} /></FormControl><FormHint /></FormItem>
              )} />
              <FormField control={form.control} name="purchase_date" render={({ field }) => (
                <FormItem><FormLabel>Purchase date</FormLabel><FormControl><Input type="date" max={todayISO()} {...field} /></FormControl><FormHint /></FormItem>
              )} />
            </fieldset>
          </FormBody>
          <FormFooter>
            <CancelButton onClick={onClose} />
            <SaveButton saving={create.isPending || update.isPending}>{vehicle ? "Save changes" : "Save vehicle"}</SaveButton>
          </FormFooter>
        </form>
      </Form>
    </FormDialog>
  );
}
