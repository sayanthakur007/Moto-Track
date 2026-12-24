import { queryOptions, usePrefetchQuery, useQuery } from "@tanstack/react-query";
import { fetchVehicleModels } from "./api";

// A reference list that only changes when the site owner edits it, so one download per visit is enough.
const vehicleModelsQuery = queryOptions({
  queryKey: ["vehicle-models"],
  queryFn: fetchVehicleModels,
  staleTime: Infinity,
  gcTime: Infinity,
});

export function useVehicleModels() {
  return useQuery(vehicleModelsQuery);
}

/** For pages where adding a vehicle is the likely next step. */
export function usePrefetchVehicleModels() {
  usePrefetchQuery(vehicleModelsQuery);
}
