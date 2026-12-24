import { fetchAllRows } from "@/lib/fetch-all-rows";
import { loadSupabase } from "@/lib/load-supabase";
import type { VehicleModel } from "@/types/database";

export async function fetchVehicleModels(): Promise<VehicleModel[]> {
  const sb = await loadSupabase();
  return fetchAllRows<VehicleModel>((from, to) =>
    sb.from("vehicle_models").select("id, brand, model, vehicle_type").order("brand").order("model").order("id").range(from, to)
  );
}
