import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { OwnVehicle, VehicleInsert } from "@/types/database";

const COLUMNS = "id, vehicle_type, brand, model, registration_number, purchase_date, current_odometer_km";

const normalize = (row: OwnVehicle): OwnVehicle => ({ ...row, current_odometer_km: Number(row.current_odometer_km) });

export async function fetchVehicles(): Promise<OwnVehicle[]> {
  const sb = await loadSupabase();
  const rows = await fetchAllRows<OwnVehicle>((from, to) =>
    sb.from("vehicles").select(COLUMNS).order("created_at", { ascending: true }).order("id").range(from, to)
  );
  return rows.map(normalize);
}

export async function createVehicle(payload: VehicleInsert): Promise<OwnVehicle> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("vehicles").insert(payload).select(COLUMNS).single();
  if (error) throw error;
  return normalize(data as OwnVehicle);
}

export async function updateVehicle(id: string, payload: Partial<VehicleInsert>): Promise<OwnVehicle> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("vehicles").update(payload).eq("id", id).select(COLUMNS).single();
  if (error) throw error;
  return normalize(data as OwnVehicle);
}

export async function deleteVehicle(id: string): Promise<void> {
  const sb = await loadSupabase();
  const { error } = await sb.from("vehicles").delete().eq("id", id);
  if (error) throw error;
}

/** Moves the odometer forward, never back. One conditional update, so nothing has to be read first. */
export async function raiseOdometer(vehicleId: string, odometerKm: number): Promise<void> {
  const sb = await loadSupabase();
  const { error } = await sb
    .from("vehicles")
    .update({ current_odometer_km: odometerKm })
    .eq("id", vehicleId)
    .or(`current_odometer_km.lt.${odometerKm},current_odometer_km.is.null`);
  if (error) throw error;
}
