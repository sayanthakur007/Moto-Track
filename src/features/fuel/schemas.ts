import { z } from "zod";
import { optionalText, pastDate, requiredNumber, requiredText } from "@/lib/form-schema";

export const fuelLogSchema = z.object({
  vehicle_id: requiredText("Choose a vehicle"),
  filled_on: pastDate("Enter the date"),
  odometer_km: requiredNumber("Enter the odometer reading"),
  litres: requiredNumber("Enter the litres"),
  price_per_litre: requiredNumber("Enter the price"),
  total_amount: requiredNumber("Enter the total"),
  is_full_tank: z.boolean(),
  notes: optionalText,
});

export type FuelFormInput = z.input<typeof fuelLogSchema>;
export type FuelFormValues = z.output<typeof fuelLogSchema>;
