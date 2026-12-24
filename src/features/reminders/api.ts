import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { OwnReminder, ReminderInsert } from "@/types/database";

const COLUMNS = "id, vehicle_id, title, kind, due_date, due_odometer_km, is_done";

const normalize = (row: OwnReminder): OwnReminder => ({
  ...row,
  due_odometer_km: row.due_odometer_km == null ? null : Number(row.due_odometer_km),
});

export async function fetchReminders(): Promise<OwnReminder[]> {
  const sb = await loadSupabase();
  const rows = await fetchAllRows<OwnReminder>((from, to) =>
    sb.from("reminders").select(COLUMNS).order("created_at", { ascending: false }).order("id").range(from, to)
  );
  return rows.map(normalize);
}

export async function createReminder(payload: ReminderInsert): Promise<OwnReminder> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("reminders").insert(payload).select(COLUMNS).single();
  if (error) throw error;
  return normalize(data as OwnReminder);
}

export async function updateReminder(id: string, payload: Partial<ReminderInsert>): Promise<OwnReminder> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("reminders").update(payload).eq("id", id).select(COLUMNS).single();
  if (error) throw error;
  return normalize(data as OwnReminder);
}

export async function deleteReminder(id: string): Promise<void> {
  const sb = await loadSupabase();
  const { error } = await sb.from("reminders").delete().eq("id", id);
  if (error) throw error;
}
