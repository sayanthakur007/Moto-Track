import { FormControl } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { vehicleName } from "@/lib/format";
import type { OwnVehicle } from "@/types/database";

interface VehicleSelectProps {
  value: string;
  onChange: (id: string) => void;
  vehicles: OwnVehicle[];
}

/** For use inside a FormField. */
export function VehicleSelect({ value, onChange, vehicles }: VehicleSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl><SelectTrigger><SelectValue placeholder="Choose a vehicle" /></SelectTrigger></FormControl>
      <SelectContent>
        {vehicles.map((vehicle) => <SelectItem key={vehicle.id} value={vehicle.id}>{vehicleName(vehicle)}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
