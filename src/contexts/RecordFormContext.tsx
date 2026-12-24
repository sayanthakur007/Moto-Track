import { createContext, Suspense, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { ReminderPreset } from "@/features/reminders/constants";
import { useVehicles } from "@/features/vehicles/hooks";
import { lazyPage } from "@/lib/lazy-page";
import type { OwnExpense, OwnFuelLog, OwnReminder, OwnServiceRecord, OwnVehicle } from "@/types/database";

// The forms, with their validation library, are only downloaded once the page itself is ready.
const VehicleForm = lazyPage(() => import("@/features/vehicles/components/VehicleForm"), "VehicleForm");
const FuelForm = lazyPage(() => import("@/features/fuel/components/FuelForm"), "FuelForm");
const ServiceForm = lazyPage(() => import("@/features/service/components/ServiceForm"), "ServiceForm");
const ExpenseForm = lazyPage(() => import("@/features/expenses/components/ExpenseForm"), "ExpenseForm");
const ReminderForm = lazyPage(() => import("@/features/reminders/components/ReminderForm"), "ReminderForm");
const FORMS = [VehicleForm, FuelForm, ServiceForm, ExpenseForm, ReminderForm];

/** Leave the record out to add a new one. */
export type RecordFormRequest =
  | { kind: "vehicle"; vehicle?: OwnVehicle }
  | { kind: "fuel"; log?: OwnFuelLog }
  | { kind: "service"; record?: OwnServiceRecord }
  | { kind: "expense"; expense?: OwnExpense }
  | { kind: "reminder"; reminder?: OwnReminder; preset?: ReminderPreset };

const RecordFormContext = createContext<((request: RecordFormRequest) => void) | null>(null);

/** Opens any add or edit form from anywhere in the app. */
export function useRecordForm() {
  const open = useContext(RecordFormContext);
  if (!open) throw new Error("useRecordForm must be used within RecordFormProvider");
  return open;
}

export function RecordFormProvider({ children }: { children: ReactNode }) {
  const { data: vehicles } = useVehicles();
  const [request, setRequest] = useState<RecordFormRequest | null>(null);
  // What was asked for before a vehicle had to be added first.
  const [next, setNext] = useState<RecordFormRequest | null>(null);
  const noVehicles = vehicles?.length === 0;

  const open = useCallback((wanted: RecordFormRequest) => {
    const vehicleFirst = noVehicles && wanted.kind !== "vehicle";
    setNext(vehicleFirst ? wanted : null);
    setRequest(vehicleFirst ? { kind: "vehicle" } : wanted);
  }, [noVehicles]);

  const close = useCallback(() => {
    setRequest(null);
    setNext(null);
  }, []);

  const vehicleSaved = () => {
    setRequest(next);
    setNext(null);
  };

  useEffect(() => {
    const preload = () => FORMS.forEach((form) => void form.preload().catch(() => undefined));
    const timer = window.setTimeout(preload, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <RecordFormContext.Provider value={open}>
      {children}
      {request && (
        <Suspense fallback={<FormLoading />}>
          {request.kind === "vehicle" && <VehicleForm vehicle={request.vehicle} neededFirst={next !== null} onSaved={vehicleSaved} onClose={close} />}
          {request.kind === "fuel" && <FuelForm log={request.log} onClose={close} />}
          {request.kind === "service" && <ServiceForm record={request.record} onClose={close} />}
          {request.kind === "expense" && <ExpenseForm expense={request.expense} onClose={close} />}
          {request.kind === "reminder" && <ReminderForm reminder={request.reminder} preset={request.preset} onClose={close} />}
        </Suspense>
      )}
    </RecordFormContext.Provider>
  );
}

function FormLoading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 text-white" role="status">
      <Loader2 className="h-8 w-8 animate-spin" />
      <span className="sr-only">Opening the form</span>
    </div>
  );
}
