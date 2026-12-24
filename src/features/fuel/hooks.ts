import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { syncOdometer, vehicleKeys } from "@/features/vehicles/hooks";
import { formatMoney, formatNumber } from "@/lib/format";
import { notify, notifyFailure } from "@/lib/notify";
import type { FuelLogInsert, OwnFuelLog } from "@/types/database";
import { createFuelLog, deleteFuelLog, fetchFuelLogs, updateFuelLog } from "./api";

export const fuelKeys = {
  all: ["fuel-logs"] as const,
  list: () => [...fuelKeys.all, "list"] as const,
};

export function useFuelLogs() {
  return useQuery({ queryKey: fuelKeys.list(), queryFn: fetchFuelLogs });
}

function refresh(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: fuelKeys.all });
  void qc.invalidateQueries({ queryKey: vehicleKeys.all });
}

const summary = (log: OwnFuelLog) => `${formatNumber(log.litres, 2)} L for ${formatMoney(log.total_amount)}`;

export function useCreateFuelLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: FuelLogInsert) => {
      const saved = await createFuelLog(payload);
      await syncOdometer(saved.vehicle_id, saved.odometer_km);
      return saved;
    },
    onSuccess: (saved) => {
      refresh(qc);
      notify.success("Fuel entry added", summary(saved));
    },
    onError: notifyFailure("The fuel entry was not saved"),
  });
}

export function useUpdateFuelLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: FuelLogInsert }) => {
      const saved = await updateFuelLog(id, payload);
      await syncOdometer(saved.vehicle_id, saved.odometer_km);
      return saved;
    },
    onSuccess: (saved) => {
      refresh(qc);
      notify.success("Fuel entry updated", summary(saved));
    },
    onError: notifyFailure("The changes were not saved"),
  });
}

export function useDeleteFuelLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteFuelLog(id),
    onSuccess: () => {
      refresh(qc);
      notify.success("Fuel entry deleted");
    },
    onError: notifyFailure("The fuel entry was not deleted"),
  });
}
