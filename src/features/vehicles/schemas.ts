import { z } from "zod";
import { optionalAmount, optionalDate, requiredText } from "@/lib/form-schema";
import { VEHICLE_TYPES } from "./constants";

export const vehicleSchema = z.object({
  brand: requiredText("Add the brand"),
  model: requiredText("Add the model"),
  vehicle_type: z.enum(VEHICLE_TYPES),
  registration_number: requiredText("Enter the registration number").transform((text) => text.toUpperCase().replace(/\s+/g, " ")),
  current_odometer_km: optionalAmount,
  purchase_date: optionalDate,
});

export type VehicleFormInput = z.input<typeof vehicleSchema>;
export type VehicleFormValues = z.output<typeof vehicleSchema>;
