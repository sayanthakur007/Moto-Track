import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { FuelLogInsert, OwnFuelLog } from "@/types/database";

const COLUMNS = "id, vehicle_id, filled_on, odometer_km, litres, price_per_litre, total_amount, is_full_tank, notes";

const normalize = (row: OwnFuelLog): OwnFuelLog => ({
  ...row,
  odometer_km: Number(row.odometer_km),
  litres: Number(row.litres),
  price_per_litre: Number(row.price_per_litre),
  total_amount: Number(row.total_amount),
});

const readable = (error: { code?: string } & Error) =>
  error.code === "23505" ? new Error("You already have an entry with this odometer reading for this vehicle.") : error;

/** Newest first. */
export async function fetchFuelLogs(): Promise<OwnFuelLog[]> {
  const sb = await loadSupabase();
  const rows = await fetchAllRows<OwnFuelLog>((from, to) =>
    sb.from("fuel_logs").select(COLUMNS).order("filled_on", { ascending: false }).order("odometer_km", { ascending: false }).order("id").range(from, to)
  );
  return rows.map(normalize);
}

export async function createFuelLog(payload: FuelLogInsert): Promise<OwnFuelLog> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("fuel_logs").insert(payload).select(COLUMNS).single();
  if (error) throw readable(error);
  return normalize(data as OwnFuelLog);
}

export async function updateFuelLog(id: string, payload: FuelLogInsert): Promise<OwnFuelLog> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("fuel_logs").update(payload).eq("id", id).select(COLUMNS).single();
  if (error) throw readable(error);
  return normalize(data as OwnFuelLog);
}

export async function deleteFuelLog(id: string): Promise<void> {
  const sb = await loadSupabase();
  const { error } = await sb.from("fuel_logs").delete().eq("id", id);
  if (error) throw error;
}
