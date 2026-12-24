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
import { todayISO } from "@/lib/format";
import type { OwnExpense, OwnVehicle } from "@/types/database";
import { EXPENSE_CATEGORIES } from "../constants";
import { useCreateExpense, useUpdateExpense } from "../hooks";
import { expenseSchema, type ExpenseFormInput, type ExpenseFormValues } from "../schemas";

interface ExpenseFormProps {
  /** Leave out to add a new expense. */
  expense?: OwnExpense;
  onClose: () => void;
}

export function ExpenseForm({ expense, onClose }: ExpenseFormProps) {
  const vehicles = useVehicles();
  const title = expense ? "Edit expense" : "Add expense";
  if (!vehicles.data) return <FormDialogStatus title={title} error={vehicles.error} onRetry={vehicles.refetch} onClose={onClose} />;
  return <ExpenseFields title={title} expense={expense} vehicles={vehicles.data} onClose={onClose} />;
}

function ExpenseFields({ title, expense, vehicles, onClose }: ExpenseFormProps & { title: string; vehicles: OwnVehicle[] }) {
  const { selectedVehicle } = useVehicleSelection();
  const create = useCreateExpense();
  const update = useUpdateExpense();
  const form = useForm<ExpenseFormInput, unknown, ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      vehicle_id: expense?.vehicle_id ?? selectedVehicle?.id ?? vehicles[0]?.id ?? "",
      category: expense?.category,
      amount: expense ? String(expense.amount) : "",
      spent_on: expense?.spent_on.slice(0, 10) ?? todayISO(),
      description: expense?.description ?? "",
    },
  });

  const onSubmit = (values: ExpenseFormValues) => {
    if (expense) update.mutate({ id: expense.id, payload: values }, { onSuccess: onClose });
    else create.mutate(values, { onSuccess: onClose });
  };

  return (
    <FormDialog title={title} description="Fuel and service costs have their own pages." dirty={form.formState.isDirty} onClose={onClose}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={FORM_LAYOUT}>
          <FormBody>
            <FormField control={form.control} name="vehicle_id" render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1"><FormLabel>Vehicle</FormLabel><VehicleSelect value={field.value} onChange={field.onChange} vehicles={vehicles} /><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="category" render={({ field }) => (
              <FormItem className="col-span-2 sm:col-span-1">
                <FormLabel>Category</FormLabel>
                <Select value={field.value ?? ""} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger ref={field.ref}><SelectValue placeholder="Choose a category" /></SelectTrigger></FormControl>
                  <SelectContent>{EXPENSE_CATEGORIES.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent>
                </Select>
                <FormHint />
              </FormItem>
            )} />
            <FormField control={form.control} name="amount" render={({ field }) => (
              <FormItem><FormLabel>Amount (₹)</FormLabel><FormControl><NumberInput {...field} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="spent_on" render={({ field }) => (
              <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" max={todayISO()} {...field} /></FormControl><FormHint /></FormItem>
            )} />
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem className="col-span-2"><FormLabel>Description (optional)</FormLabel><FormControl><Input autoComplete="off" {...field} /></FormControl><FormHint /></FormItem>
            )} />
          </FormBody>
          <FormFooter>
            <CancelButton onClick={onClose} />
            <SaveButton saving={create.isPending || update.isPending}>{expense ? "Save changes" : "Save expense"}</SaveButton>
          </FormFooter>
        </form>
      </Form>
    </FormDialog>
  );
}
