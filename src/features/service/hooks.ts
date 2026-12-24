import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { syncOdometer, vehicleKeys } from "@/features/vehicles/hooks";
import { formatMoney } from "@/lib/format";
import { notify, notifyFailure } from "@/lib/notify";
import type { OwnServiceRecord, ServicePartInsert, ServiceRecordInsert } from "@/types/database";
import { createServiceRecord, deleteServiceRecord, fetchServiceParts, fetchServiceRecords, updateServiceRecord } from "./api";

export const serviceKeys = {
  all: ["service-records"] as const,
  list: () => [...serviceKeys.all, "list"] as const,
  parts: (id: string) => [...serviceKeys.all, "parts", id] as const,
};

export function useServiceRecords() {
  return useQuery({ queryKey: serviceKeys.list(), queryFn: fetchServiceRecords });
}

export function useServiceParts(serviceId: string | undefined) {
  return useQuery({ queryKey: serviceKeys.parts(serviceId ?? ""), queryFn: () => fetchServiceParts(serviceId!), enabled: !!serviceId });
}

function refresh(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: serviceKeys.all });
  void qc.invalidateQueries({ queryKey: vehicleKeys.all });
}

const summary = (record: OwnServiceRecord) => `${record.category}, ${formatMoney(record.total_cost)}`;

export function useCreateServiceRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ payload, parts }: { payload: ServiceRecordInsert; parts: ServicePartInsert[] }) => {
      const saved = await createServiceRecord(payload, parts);
      await syncOdometer(saved.vehicle_id, saved.odometer_km);
      return saved;
    },
    onSuccess: (saved) => {
      refresh(qc);
      notify.success("Service record added", summary(saved));
    },
    onError: notifyFailure("The service record was not saved"),
  });
}

export function useUpdateServiceRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (change: { id: string; payload: ServiceRecordInsert; parts: ServicePartInsert[]; replacedPartIds: string[] }) => {
      const saved = await updateServiceRecord(change.id, change.payload, change.parts, change.replacedPartIds);
      await syncOdometer(saved.vehicle_id, saved.odometer_km);
      return saved;
    },
    onSuccess: (saved) => {
      refresh(qc);
      notify.success("Service record updated", summary(saved));
    },
    onError: notifyFailure("The changes were not saved"),
  });
}

export function useDeleteServiceRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteServiceRecord(id),
    onSuccess: () => {
      refresh(qc);
      notify.success("Service record deleted");
    },
    onError: notifyFailure("The service record was not deleted"),
  });
}
