import { Bike, Car } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ALL_VEHICLES, useVehicleSelection } from "@/contexts/VehicleContext";
import { useVehicles } from "@/features/vehicles/hooks";
import { vehicleName } from "@/lib/format";

export function VehicleSwitcher() {
  const { selectedVehicleId, setSelectedVehicleId } = useVehicleSelection();
  const { data: vehicles } = useVehicles();
  return (
    <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
      <SelectTrigger className="text-sm" aria-label="Vehicle shown"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_VEHICLES}>All vehicles</SelectItem>
        {vehicles?.map((vehicle) => {
          const Icon = vehicle.vehicle_type === "car" ? Car : Bike;
          return (
            <SelectItem key={vehicle.id} value={vehicle.id}>
              <span className="flex items-center gap-2"><Icon className="h-4 w-4 shrink-0" aria-hidden="true" />{vehicleName(vehicle)}</span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
