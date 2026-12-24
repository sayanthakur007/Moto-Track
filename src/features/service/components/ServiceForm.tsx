import { useRef, useState, type FormEvent } from "react";
import { useFieldArray, useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Paperclip, Plus, Trash2 } from "lucide-react";
import { CancelButton, FORM_LAYOUT, FormBody, FormDialog, FormDialogStatus, FormFooter, SaveButton } from "@/components/shared/FormDialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormHint, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { VehicleSelect } from "@/features/vehicles/components/VehicleSelect";
import { useVehicles } from "@/features/vehicles/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm, formatMoney, todayISO } from "@/lib/format";
import { notifyFailure } from "@/lib/notify";
import { parseNumber, toFieldText } from "@/lib/numbers";
import { cn } from "@/lib/utils";
import type { OwnServicePart, OwnServiceRecord, OwnVehicle } from "@/types/database";
import { uploadInvoice } from "../api";
import { INVOICE_MAX_BYTES, INVOICE_TYPES, SERVICE_CATEGORIES } from "../constants";
import { useCreateServiceRecord, useServiceParts, useUpdateServiceRecord } from "../hooks";
import { serviceRecordSchema, type ServiceFormInput, type ServiceFormValues } from "../schemas";

const STEPS: { name: string; fields: FieldPath<ServiceFormInput>[] }[] = [
  { name: "Visit", fields: ["vehicle_id", "category", "serviced_on", "odometer_km", "service_centre"] },
  { name: "Work and cost", fields: ["work_performed", "labour_cost", "parts_cost", "parts"] },
  { name: "Bill and notes", fields: ["notes"] },
];
const LAST_STEP = STEPS.length - 1;

const amount = (text: string) => parseNumber(text) || 0;

interface ServiceFormProps {
  /** Leave out to add a new record. */
  record?: OwnServiceRecord;
  onClose: () => void;
}

export function ServiceForm({ record, onClose }: ServiceFormProps) {
  const vehicles = useVehicles();
  const parts = useServiceParts(record?.id);
  const title = record ? "Edit service record" : "Add service";
  // Saving replaces the parts list, so an existing record only opens once its parts have arrived.
  if (!vehicles.data || (record && !parts.data)) {
    const { error, retry } = record ? combineQueries(vehicles, parts) : combineQueries(vehicles);
    return <FormDialogStatus title={title} error={error} onRetry={retry} onClose={onClose} />;
  }
  return <ServiceFields title={title} record={record} savedParts={parts.data ?? []} vehicles={vehicles.data} onClose={onClose} />;
}

function ServiceFields({ title, record, savedParts, vehicles, onClose }: ServiceFormProps & { title: string; savedParts: OwnServicePart[]; vehicles: OwnVehicle[] }) {
  const { user } = useAuth();
  const { selectedVehicle } = useVehicleSelection();
  const create = useCreateServiceRecord();
  const update = useUpdateServiceRecord();
  const [step, setStep] = useState(0);
  const [invoice, setInvoice] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const form = useForm<ServiceFormInput, unknown, ServiceFormValues>({
    resolver: zodResolver(serviceRecordSchema),
    defaultValues: {
      vehicle_id: record?.vehicle_id ?? selectedVehicle?.id ?? vehicles[0]?.id ?? "",
      category: record?.category ?? "General service",
      serviced_on: record?.serviced_on.slice(0, 10) ?? todayISO(),
      odometer_km: record ? String(record.odometer_km) : "",
      service_centre: record?.service_centre ?? "",
      work_performed: record?.work_performed ?? "",
      labour_cost: record ? String(record.labour_cost) : "",
      parts_cost: record ? String(record.parts_cost) : "",
      parts: savedParts.map((part) => ({ part_name: part.part_name, cost: String(part.cost) })),
      notes: record?.notes ?? "",
    },
  });
  const partRows = useFieldArray({ control: form.control, name: "parts" });
  const values = form.watch();
  const vehicle = vehicles.find((entry) => entry.id === values.vehicle_id);
  const total = amount(values.labour_cost) + amount(values.parts_cost);
  const saving = uploading || create.isPending || update.isPending;

  /** Going back is always allowed. Going forward checks every step on the way. */
  const goTo = async (target: number) => {
    for (let index = step; index < target; index++) {
      if (!(await form.trigger(STEPS[index].fields, { shouldFocus: true }))) {
        setStep(index);
        return;
      }
    }
    setStep(target);
  };

  const sumParts = () => {
    const sum = form.getValues("parts").reduce((all, part) => all + amount(part.cost), 0);
    form.setValue("parts_cost", sum > 0 ? toFieldText(sum) : "", { shouldDirty: true });
  };

  const save = async ({ parts, ...payload }: ServiceFormValues) => {
    let invoicePath = record?.invoice_path ?? null;
    if (invoice && user) {
      setUploading(true);
      try {
        invoicePath = await uploadInvoice(user.id, payload.vehicle_id, invoice);
      } catch (error) {
        notifyFailure("The bill was not uploaded, so nothing was saved yet")(error);
        return;
      } finally {
        setUploading(false);
      }
    }
    const complete = { ...payload, invoice_path: invoicePath };
    if (record) update.mutate({ id: record.id, payload: complete, parts, replacedPartIds: savedParts.map((part) => part.id) }, { onSuccess: onClose });
    else create.mutate({ payload: complete, parts }, { onSuccess: onClose });
  };

  // An existing record can be saved from any step. A new one is saved on the last.
  const canSave = record !== undefined || step === LAST_STEP;
  const onSubmit = (event: FormEvent) => {
    if (canSave) {
      void form.handleSubmit(save, (errors) => setStep(STEPS.findIndex(({ fields }) => fields.some((field) => field in errors))))(event);
      return;
    }
    event.preventDefault();
    void goTo(step + 1);
  };

  return (
    <FormDialog title={title} description={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].name}`} dirty={form.formState.isDirty || invoice !== null} onClose={onClose}>
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate className={FORM_LAYOUT}>
          <ol className="flex gap-2 px-4 pt-3 sm:px-6 sm:pt-4">
            {STEPS.map(({ name }, index) => (
              <li key={name} className="flex-1">
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={index === step ? "step" : undefined}
                  className={cn("w-full border-t-4 pt-1.5 text-left text-xs transition-colors", index <= step ? "border-primary font-semibold" : "border-muted text-muted-foreground")}
                >
                  {name}
                </button>
              </li>
            ))}
          </ol>
          <FormBody key={step}>
            {step === 0 && (
              <>
                <FormField control={form.control} name="vehicle_id" render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1"><FormLabel>Vehicle</FormLabel><VehicleSelect value={field.value} onChange={field.onChange} vehicles={vehicles} /><FormHint /></FormItem>
                )} />
                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem className="col-span-2 sm:col-span-1">
                    <FormLabel>Main work</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>{SERVICE_CATEGORIES.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormHint />
                  </FormItem>
                )} />
                <FormField control={form.control} name="serviced_on" render={({ field }) => (
                  <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" max={todayISO()} {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <FormField control={form.control} name="odometer_km" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Odometer (km)</FormLabel>
                    <FormControl><NumberInput whole {...field} /></FormControl>
                    <FormHint>{vehicle && vehicle.current_odometer_km > 0 && `Now: ${formatKm(vehicle.current_odometer_km)}`}</FormHint>
                  </FormItem>
                )} />
                <FormField control={form.control} name="service_centre" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Service centre (optional)</FormLabel><FormControl><Input autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
                )} />
              </>
            )}

            {step === 1 && (
              <>
                <FormField control={form.control} name="work_performed" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Work done (optional)</FormLabel><FormControl><Input autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <div className="col-span-2">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-medium">Replaced parts (optional)</h3>
                    <Button type="button" variant="outline" size="sm" onClick={() => partRows.append({ part_name: "", cost: "" })}><Plus /> Add part</Button>
                  </div>
                  {partRows.fields.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {partRows.fields.map((row, index) => (
                        <li key={row.id} className="flex items-start gap-2">
                          <FormField control={form.control} name={`parts.${index}.part_name`} render={({ field }) => (
                            <FormItem className="min-w-0 flex-1"><FormControl><Input aria-label={`Part ${index + 1} name`} placeholder="Part name" autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
                          )} />
                          <FormField control={form.control} name={`parts.${index}.cost`} render={({ field }) => (
                            <FormItem className="w-24 sm:w-32"><FormControl><NumberInput aria-label={`Part ${index + 1} cost in rupees`} placeholder="₹" {...field} onChange={(text) => { field.onChange(text); sumParts(); }} /></FormControl><FormHint /></FormItem>
                          )} />
                          <Button type="button" variant="ghost" size="icon" className="h-11 w-11 sm:h-10 sm:w-10" onClick={() => { partRows.remove(index); sumParts(); }} aria-label={`Remove part ${index + 1}`}><Trash2 /></Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <FormField control={form.control} name="parts_cost" render={({ field }) => (
                  <FormItem><FormLabel>Parts cost (₹)</FormLabel><FormControl><NumberInput {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <FormField control={form.control} name="labour_cost" render={({ field }) => (
                  <FormItem><FormLabel>Labour cost (₹)</FormLabel><FormControl><NumberInput {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <p className="col-span-2 flex justify-between border-t pt-3 font-semibold"><span>Total</span><span className="tabular-nums">{formatMoney(total)}</span></p>
              </>
            )}

            {step === 2 && (
              <>
                <InvoiceField file={invoice} hasSaved={!!record?.invoice_path} onChange={setInvoice} />
                <FormField control={form.control} name="notes" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Notes (optional)</FormLabel><FormControl><Input autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
                )} />
                <dl className="col-span-2 grid grid-cols-2 gap-3 rounded-xl border bg-card p-4 text-sm">
                  <div><dt className="text-muted-foreground">Work</dt><dd className="font-semibold">{values.category}</dd></div>
                  <div><dt className="text-muted-foreground">Total</dt><dd className="font-semibold tabular-nums">{formatMoney(total)}</dd></div>
                  <div><dt className="text-muted-foreground">Date</dt><dd className="font-semibold">{formatDate(values.serviced_on)}</dd></div>
                  <div><dt className="text-muted-foreground">Odometer</dt><dd className="font-semibold">{formatKm(parseNumber(values.odometer_km))}</dd></div>
                </dl>
              </>
            )}
          </FormBody>
          <FormFooter>
            {step === 0 ? <CancelButton onClick={onClose} /> : <Button type="button" variant="outline" className="h-12 sm:h-10" onClick={() => setStep(step - 1)}>Back</Button>}
            {record && step < LAST_STEP && <Button type="button" variant="outline" className="h-12 sm:h-10" onClick={() => goTo(step + 1)}>Next</Button>}
            {canSave
              ? <SaveButton saving={saving}>{record ? "Save changes" : "Save service record"}</SaveButton>
              : <Button type="submit" className="h-12 flex-1 text-base sm:h-10 sm:flex-none sm:text-sm">Next</Button>}
          </FormFooter>
        </form>
      </Form>
    </FormDialog>
  );
}

function InvoiceField({ file, hasSaved, onChange }: { file: File | null; hasSaved: boolean; onChange: (file: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = (chosen: File | undefined) => {
    if (!chosen) return;
    const problem = !INVOICE_TYPES.includes(chosen.type) ? "Choose a JPG, PNG, WebP or PDF file." : chosen.size > INVOICE_MAX_BYTES ? "This file is over 5 MB. Choose a smaller one." : null;
    setError(problem);
    if (!problem) onChange(chosen);
  };

  return (
    <div className="col-span-2 space-y-2">
      <p id="invoice-label" className="text-sm font-medium">Bill (optional)</p>
      <div className="flex items-center gap-3 rounded-xl border border-dashed bg-card p-3">
        <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p id="invoice-status" className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          {file ? file.name : hasSaved ? "A bill is attached" : "Photo or PDF, up to 5 MB"}
        </p>
        {file && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Remove</Button>}
        <Button type="button" variant="outline" size="sm" aria-labelledby="invoice-action invoice-label" aria-describedby="invoice-status invoice-error" onClick={() => input.current?.click()}>
          <Paperclip /> <span id="invoice-action">{file || hasSaved ? "Replace" : "Attach"}</span>
        </Button>
        <input ref={input} type="file" accept={INVOICE_TYPES.join(",")} className="hidden" tabIndex={-1} aria-hidden="true" onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ""; }} />
      </div>
      {error && <p id="invoice-error" role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
