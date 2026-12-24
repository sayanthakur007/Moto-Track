import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vehicleName } from "@/lib/format";
import { notify, notifyFailure } from "@/lib/notify";
import type { OwnVehicle, VehicleInsert } from "@/types/database";
import { createVehicle, deleteVehicle, fetchVehicles, raiseOdometer, updateVehicle } from "./api";

export const vehicleKeys = {
  all: ["vehicles"] as const,
  list: () => [...vehicleKeys.all, "list"] as const,
};

export function useVehicles() {
  return useQuery({ queryKey: vehicleKeys.list(), queryFn: fetchVehicles });
}

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: VehicleInsert) => createVehicle(payload),
    onSuccess: (saved) => {
      // Straight into the list, so a form that opens next already knows this vehicle.
      qc.setQueryData<OwnVehicle[]>(vehicleKeys.list(), (vehicles) => [...(vehicles ?? []), saved]);
      notify.success("Vehicle added", `${vehicleName(saved)}, ${saved.registration_number}`);
    },
    onError: notifyFailure("The vehicle was not saved"),
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<VehicleInsert> }) => updateVehicle(id, payload),
    onSuccess: (saved) => {
      qc.setQueryData<OwnVehicle[]>(vehicleKeys.list(), (vehicles) => vehicles?.map((v) => (v.id === saved.id ? saved : v)));
      notify.success("Vehicle updated", vehicleName(saved));
    },
    onError: notifyFailure("The changes were not saved"),
  });
}

export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteVehicle(id),
    onSuccess: () => {
      // Its records go with it, so every list is out of date.
      void qc.invalidateQueries();
      notify.success("Vehicle deleted");
    },
    onError: notifyFailure("The vehicle was not deleted"),
  });
}

/** The record is already saved at this point, so a failure here is a warning and not an error. */
export async function syncOdometer(vehicleId: string, odometerKm: number) {
  try {
    await raiseOdometer(vehicleId, odometerKm);
  } catch (error) {
    console.error("Odometer:", error);
    notify.warning("Saved, but the vehicle's odometer was not updated", "Edit the vehicle to set the current reading.");
  }
}
