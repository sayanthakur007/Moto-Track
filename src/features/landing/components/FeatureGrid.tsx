import type { ReactNode } from "react";
import { Bell, Fuel, History, Receipt, Wallet, Wrench, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EXPENSE_CATEGORIES } from "@/features/expenses/constants";
import { Reveal } from "./Reveal";

function MileageExample() {
  return (
    <div className="flex w-full items-center justify-between gap-4 tabular-nums">
      <div className="text-sm">
        <p>400 km driven</p>
        <p className="mt-1 border-t pt-1">17 L of fuel</p>
      </div>
      <p className="text-2xl font-bold">
        23.5 <span className="text-sm font-medium">km/L</span>
      </p>
    </div>
  );
}

function ServiceExample() {
  return (
    <div className="w-full space-y-1.5 text-sm tabular-nums">
      <p className="flex justify-between"><span>Labour</span><span>₹450</span></p>
      <p className="flex justify-between"><span>Parts</span><span>₹1,150</span></p>
      <p className="flex justify-between border-t pt-1.5 font-bold"><span>Total</span><span>₹1,600</span></p>
    </div>
  );
}

function ReminderExample() {
  return (
    <div className="w-full space-y-2 text-sm">
      <p className="flex items-center justify-between"><span>Insurance renewal</span><Badge variant="destructive">Overdue</Badge></p>
      <p className="flex items-center justify-between"><span>Engine oil</span><Badge variant="warning">Due soon</Badge></p>
      <p className="flex items-center justify-between"><span>PUC expiry</span><Badge variant="muted">Upcoming</Badge></p>
    </div>
  );
}

function ExpenseExample() {
  return (
    <div className="flex flex-wrap gap-2">
      {EXPENSE_CATEGORIES.map((category) => (
        <Badge key={category} variant="outline" className="bg-card font-medium">{category}</Badge>
      ))}
    </div>
  );
}

const HISTORY: { icon: LucideIcon; title: string; date: string }[] = [
  { icon: Fuel, title: "Fuel fill-up", date: "12 Mar" },
  { icon: Wrench, title: "Chain clean & lube", date: "03 Mar" },
  { icon: Wallet, title: "Toll", date: "01 Mar" },
];

function TimelineExample() {
  return (
    <div className="relative w-full space-y-2 text-sm">
      <span className="absolute inset-y-2 left-3 w-px bg-border" />
      {HISTORY.map(({ icon: Icon, title, date }) => (
        <p key={title} className="relative flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-full border bg-card"><Icon className="h-3.5 w-3.5" /></span>
          <span>{title}</span>
          <span className="ml-auto tabular-nums">{date}</span>
        </p>
      ))}
    </div>
  );
}

const SPLIT = [
  { label: "Fuel", amount: 1840, color: "bg-chart-1" },
  { label: "Service", amount: 1600, color: "bg-chart-2" },
  { label: "Other", amount: 360, color: "bg-foreground/40" },
];

function ReportExample() {
  return (
    <div className="w-full">
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {SPLIT.map(({ label, amount, color }) => (
          <span key={label} className={color} style={{ flexGrow: amount }} />
        ))}
      </div>
      <div className="mt-3 flex justify-between text-sm tabular-nums">
        {SPLIT.map(({ label, amount, color }) => (
          <div key={label}>
            <p className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${color}`} />{label}</p>
            <p className="font-bold">₹{amount.toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const FEATURES: { icon: LucideIcon; title: string; text: string; example: ReactNode }[] = [
  {
    icon: Fuel,
    title: "Fuel and mileage",
    text: "Log each fill-up and MotoTrack works out km/L between full tanks, with partial fills counted in.",
    example: <MileageExample />,
  },
  {
    icon: Wrench,
    title: "Service records",
    text: "Save the work done, labour and parts costs, and a photo or PDF of the bill.",
    example: <ServiceExample />,
  },
  {
    icon: Bell,
    title: "Reminders",
    text: "Set a due date, an odometer reading, or both. The bell shows how many need attention.",
    example: <ReminderExample />,
  },
  {
    icon: Wallet,
    title: "Expenses",
    text: "Record insurance, tolls, parking and fines next to your fuel and service spend.",
    example: <ExpenseExample />,
  },
  {
    icon: History,
    title: "Timeline",
    text: "Fill-ups, services and expenses in one history, grouped by month.",
    example: <TimelineExample />,
  },
  {
    icon: Receipt,
    title: "Reports",
    text: "Pick a month to see the totals, then print the page or save it as a PDF.",
    example: <ReportExample />,
  },
];

export function FeatureGrid() {
  return (
    <div id="features" className="mx-auto max-w-7xl scroll-mt-16 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <Reveal>
        <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">Everything in one logbook</h2>
        <p className="mt-4 text-muted-foreground">The figures in these examples are sample data.</p>
      </Reveal>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text, example }, index) => (
          <li key={title}>
            <Reveal delay={(index % 3) * 80} className="h-full">
              <Card className="flex h-full flex-col overflow-hidden">
                <div aria-hidden="true" className="flex h-36 items-center border-b bg-muted/50 px-6">{example}</div>
                <div className="p-6">
                  <h3 className="flex items-center gap-2 font-semibold">
                    <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </Card>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
