import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { ExpenseInsert, OwnExpense } from "@/types/database";

const COLUMNS = "id, vehicle_id, spent_on, category, amount, description";

const normalize = (row: OwnExpense): OwnExpense => ({ ...row, amount: Number(row.amount) });

/** Newest first. */
export async function fetchExpenses(): Promise<OwnExpense[]> {
  const sb = await loadSupabase();
  const rows = await fetchAllRows<OwnExpense>((from, to) =>
    sb.from("expenses").select(COLUMNS).order("spent_on", { ascending: false }).order("id").range(from, to)
  );
  return rows.map(normalize);
}

export async function createExpense(payload: ExpenseInsert): Promise<OwnExpense> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("expenses").insert(payload).select(COLUMNS).single();
  if (error) throw error;
  return normalize(data as OwnExpense);
}

export async function updateExpense(id: string, payload: ExpenseInsert): Promise<OwnExpense> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("expenses").update(payload).eq("id", id).select(COLUMNS).single();
  if (error) throw error;
  return normalize(data as OwnExpense);
}

export async function deleteExpense(id: string): Promise<void> {
  const sb = await loadSupabase();
  const { error } = await sb.from("expenses").delete().eq("id", id);
  if (error) throw error;
}
