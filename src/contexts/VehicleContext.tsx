import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useVehicles } from "@/features/vehicles/hooks";
import type { OwnVehicle } from "@/types/database";

export const ALL_VEHICLES = "all";
const STORAGE_KEY = "mototrack-selected-vehicle";

interface VehicleContextValue {
  /** A vehicle id, or "all". */
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  selectedVehicle: OwnVehicle | null;
  /** Whether a record of this vehicle belongs in the current view. */
  inScope: (vehicleId: string) => boolean;
}

const VehicleContext = createContext<VehicleContextValue | null>(null);

function readStoredId(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ALL_VEHICLES;
  } catch {
    return ALL_VEHICLES;
  }
}

export function VehicleProvider({ children }: { children: ReactNode }) {
  const { data: vehicles } = useVehicles();
  const [storedId, setStoredId] = useState(readStoredId);

  const setSelectedVehicleId = useCallback((id: string) => {
    setStoredId(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // Private browsing: the choice lasts until the tab closes.
    }
  }, []);

  const value = useMemo<VehicleContextValue>(() => {
    // A stored vehicle that was deleted, or belongs to another account, counts as "all".
    const selectedVehicle = vehicles?.find((vehicle) => vehicle.id === storedId) ?? null;
    return {
      selectedVehicleId: selectedVehicle?.id ?? ALL_VEHICLES,
      setSelectedVehicleId,
      selectedVehicle,
      inScope: (vehicleId) => !selectedVehicle || vehicleId === selectedVehicle.id,
    };
  }, [vehicles, storedId, setSelectedVehicleId]);

  return <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>;
}

export function useVehicleSelection() {
  const context = useContext(VehicleContext);
  if (!context) throw new Error("useVehicleSelection must be used within VehicleProvider");
  return context;
}
