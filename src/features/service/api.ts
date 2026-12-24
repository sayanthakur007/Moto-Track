import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { OwnServicePart, OwnServiceRecord, ServicePartInsert, ServiceRecordInsert } from "@/types/database";

const COLUMNS =
  "id, vehicle_id, serviced_on, odometer_km, service_centre, category, work_performed, labour_cost, parts_cost, total_cost, invoice_path, notes";

const normalize = (row: OwnServiceRecord): OwnServiceRecord => ({
  ...row,
  odometer_km: Number(row.odometer_km),
  labour_cost: Number(row.labour_cost),
  parts_cost: Number(row.parts_cost),
  total_cost: Number(row.total_cost),
});

/** Newest first. */
export async function fetchServiceRecords(): Promise<OwnServiceRecord[]> {
  const sb = await loadSupabase();
  const rows = await fetchAllRows<OwnServiceRecord>((from, to) =>
    sb.from("service_records").select(COLUMNS).order("serviced_on", { ascending: false }).order("id").range(from, to)
  );
  return rows.map(normalize);
}

export async function fetchServiceParts(serviceId: string): Promise<OwnServicePart[]> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("service_parts").select("id, part_name, cost").eq("service_id", serviceId);
  if (error) throw error;
  return ((data ?? []) as OwnServicePart[]).map((part) => ({ ...part, cost: Number(part.cost) }));
}

async function insertParts(serviceId: string, parts: ServicePartInsert[]): Promise<void> {
  if (parts.length === 0) return;
  const sb = await loadSupabase();
  const { error } = await sb.from("service_parts").insert(parts.map((part) => ({ ...part, service_id: serviceId })));
  if (error) throw error;
}

// total_cost is a generated column, so it is read back but never sent.
export async function createServiceRecord(payload: ServiceRecordInsert, parts: ServicePartInsert[]): Promise<OwnServiceRecord> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("service_records").insert(payload).select(COLUMNS).single();
  if (error) throw error;
  const record = normalize(data as OwnServiceRecord);
  try {
    await insertParts(record.id, parts);
  } catch (partsError) {
    // Undo the record, so trying again does not leave two of them.
    await sb.from("service_records").delete().eq("id", record.id);
    throw partsError;
  }
  return record;
}

export async function updateServiceRecord(
  id: string,
  payload: ServiceRecordInsert,
  parts: ServicePartInsert[],
  replacedPartIds: string[]
): Promise<OwnServiceRecord> {
  const sb = await loadSupabase();
  const { data, error } = await sb.from("service_records").update(payload).eq("id", id).select(COLUMNS).single();
  if (error) throw error;
  // New parts go in before the old ones come out, so a failure in between never loses the list.
  await insertParts(id, parts);
  if (replacedPartIds.length > 0) {
    const { error: deleteError } = await sb.from("service_parts").delete().in("id", replacedPartIds);
    if (deleteError) throw deleteError;
  }
  return normalize(data as OwnServiceRecord);
}

export async function deleteServiceRecord(id: string): Promise<void> {
  const sb = await loadSupabase();
  const { error: partsError } = await sb.from("service_parts").delete().eq("service_id", id);
  if (partsError) throw partsError;
  const { error } = await sb.from("service_records").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadInvoice(userId: string, vehicleId: string, file: File): Promise<string> {
  const path = `${userId}/${vehicleId}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
  const sb = await loadSupabase();
  const { error } = await sb.storage.from("invoices").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return path;
}

export async function getInvoiceSignedUrl(path: string): Promise<string> {
  const sb = await loadSupabase();
  const { data, error } = await sb.storage.from("invoices").createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
