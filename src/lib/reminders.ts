import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Reminder } from "@/types/database";

export type ReminderStatus = "overdue" | "due_soon" | "upcoming" | "done";

export interface ReminderStatusInfo {
  status: ReminderStatus;
  remainingKm: number | null;
  remainingDays: number | null;
  label: string;
}

const km = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const days = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;

/** Due soon = within 15 days or 300 km. */
export function getReminderStatus(
  reminder: Pick<Reminder, "is_done" | "due_date" | "due_odometer_km">,
  currentOdometer: number,
  today: Date = new Date()
): ReminderStatusInfo {
  if (reminder.is_done) return { status: "done", remainingKm: null, remainingDays: null, label: "Completed" };

  const remainingKm = reminder.due_odometer_km != null ? Number(reminder.due_odometer_km) - currentOdometer : null;
  const remainingDays = reminder.due_date ? differenceInCalendarDays(parseISO(reminder.due_date), today) : null;
  const lateByKm = remainingKm != null && remainingKm < 0;
  const lateByDays = remainingDays != null && remainingDays < 0;

  if (lateByKm || lateByDays) {
    const late: string[] = [];
    if (lateByKm) late.push(`${km.format(-remainingKm)} km overdue`);
    if (lateByDays) late.push(`${days(-remainingDays)} overdue`);
    return { status: "overdue", remainingKm, remainingDays, label: late.join(" · ") };
  }

  const left: string[] = [];
  if (remainingKm != null) left.push(`${km.format(remainingKm)} km remaining`);
  if (remainingDays != null) left.push(remainingDays === 0 ? "Due today" : `${days(remainingDays)} left`);
  const dueSoon = (remainingKm != null && remainingKm <= 300) || (remainingDays != null && remainingDays <= 15);
  return { status: dueSoon ? "due_soon" : "upcoming", remainingKm, remainingDays, label: left.join(" · ") };
}
