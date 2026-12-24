import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { ReminderStatus } from "@/lib/reminders";

const STATUS: Record<ReminderStatus, { label: string; variant: BadgeProps["variant"] }> = {
  overdue: { label: "Overdue", variant: "destructive" },
  due_soon: { label: "Due soon", variant: "warning" },
  upcoming: { label: "Upcoming", variant: "muted" },
  done: { label: "Done", variant: "success" },
};

export function ReminderStatusBadge({ status }: { status: ReminderStatus }) {
  return <Badge variant={STATUS[status].variant} className="shrink-0">{STATUS[status].label}</Badge>;
}
