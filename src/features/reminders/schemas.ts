import { z } from "zod";
import { optionalDate, optionalNumber, requiredText } from "@/lib/form-schema";
import { REMINDER_KINDS } from "./constants";

export const reminderSchema = z.object({
  vehicle_id: requiredText("Choose a vehicle"),
  kind: z.enum(REMINDER_KINDS),
  title: requiredText("Give the reminder a title"),
  due_date: optionalDate,
  due_odometer_km: optionalNumber,
});

export type ReminderFormInput = z.input<typeof reminderSchema>;
export type ReminderFormValues = z.output<typeof reminderSchema>;
