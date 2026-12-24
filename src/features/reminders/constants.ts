import type { ReminderKind } from "@/types/database";

export const REMINDER_KINDS = ["service", "oil", "insurance", "puc", "custom"] as const satisfies readonly ReminderKind[];

export const REMINDER_KIND_LABELS: Record<ReminderKind, string> = {
  service: "Service",
  oil: "Oil change",
  insurance: "Insurance",
  puc: "PUC",
  custom: "Something else",
};

/** Suggested titles, filled in when a type is chosen and the title is still blank. */
export const REMINDER_TITLES: Record<ReminderKind, string> = {
  service: "Service due",
  oil: "Engine oil change",
  insurance: "Insurance renewal",
  puc: "PUC expiry",
  custom: "",
};

export interface ReminderPreset {
  vehicle_id?: string;
  title: string;
  kind: ReminderKind;
  due_date?: string;
  due_odometer_km?: number;
}
