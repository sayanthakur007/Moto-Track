import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { Expense, FuelLog, Profile, ServiceRecord, Vehicle } from "@/types/database";

// NOTE: Role promotion to admin is done manually in SQL:
//   update profiles set role = 'admin' where id = '<user-uuid>';
// Admin access to other users' data is READ-ONLY (enforced by database policies).

export type AdminProfile = Pick<Profile, "id" | "full_name" | "role" | "created_at">;
export type AdminFuelLog = Pick<FuelLog, "id" | "user_id" | "total_amount" | "created_at">;
export type AdminServiceRecord = Pick<ServiceRecord, "id" | "user_id" | "category" | "total_cost" | "created_at">;
export type AdminExpense = Pick<Expense, "id" | "user_id" | "category" | "amount" | "created_at">;

async function fetchNewestFirst<Row>(table: string, columns: string): Promise<Row[]> {
  const sb = await loadSupabase();
  return fetchAllRows<Row>((from, to) => sb.from(table).select(columns).order("created_at", { ascending: false }).order("id").range(from, to));
}

export const fetchAllProfiles = () => fetchNewestFirst<AdminProfile>("profiles", "id, full_name, role, created_at");

export async function fetchAllVehicles(): Promise<Vehicle[]> {
  const rows = await fetchNewestFirst<Vehicle>("vehicles", "id, user_id, vehicle_type, brand, model, registration_number, purchase_date, current_odometer_km, created_at");
  return rows.map((row) => ({ ...row, current_odometer_km: Number(row.current_odometer_km) }));
}

export async function fetchAllFuelLogs(): Promise<AdminFuelLog[]> {
  const rows = await fetchNewestFirst<AdminFuelLog>("fuel_logs", "id, user_id, total_amount, created_at");
  return rows.map((row) => ({ ...row, total_amount: Number(row.total_amount) }));
}

export async function fetchAllServiceRecords(): Promise<AdminServiceRecord[]> {
  const rows = await fetchNewestFirst<AdminServiceRecord>("service_records", "id, user_id, category, total_cost, created_at");
  return rows.map((row) => ({ ...row, total_cost: Number(row.total_cost) }));
}

export async function fetchAllExpenses(): Promise<AdminExpense[]> {
  const rows = await fetchNewestFirst<AdminExpense>("expenses", "id, user_id, category, amount, created_at");
  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

/** Not everyone fills in a name, so lists need something to show instead. */
export const profileName = (profile: Pick<Profile, "full_name"> | undefined) => profile?.full_name?.trim() || "No name added";
