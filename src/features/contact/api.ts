import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { ContactMessage, ContactMessageInsert } from "@/types/database";

/**
 * Visitors may add a message but cannot read the table back, so this is a plain
 * insert. Chaining .select() would make the request fail under row level security.
 */
export async function createContactMessage(payload: ContactMessageInsert): Promise<void> {
  const sb = await loadSupabase();
  const { error } = await sb.from("contact_messages").insert(payload);
  if (error) throw error;
}

/** Admin only. */
export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const sb = await loadSupabase();
  return fetchAllRows<ContactMessage>((from, to) =>
    sb.from("contact_messages").select("id, name, email, message, created_at").order("created_at", { ascending: false }).order("id").range(from, to)
  );
}
