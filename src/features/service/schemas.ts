import { z } from "zod";
import { optionalAmount, optionalText, pastDate, requiredNumber, requiredText } from "@/lib/form-schema";
import { SERVICE_CATEGORIES } from "./constants";

export const serviceRecordSchema = z.object({
  vehicle_id: requiredText("Choose a vehicle"),
  category: z.enum(SERVICE_CATEGORIES),
  serviced_on: pastDate("Enter the date"),
  odometer_km: requiredNumber("Enter the odometer reading"),
  service_centre: optionalText,
  work_performed: optionalText,
  labour_cost: optionalAmount,
  parts_cost: optionalAmount,
  parts: z.array(z.object({ part_name: requiredText("Name the part, or remove this row"), cost: optionalAmount })),
  notes: optionalText,
});

export type ServiceFormInput = z.input<typeof serviceRecordSchema>;
export type ServiceFormValues = z.output<typeof serviceRecordSchema>;
