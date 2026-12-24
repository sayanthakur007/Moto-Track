import { Bell, Bike } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Odometer } from "./Odometer";

// Sample figures that agree with each other: ₹103 per litre at an average of 35.4 km/L is ₹2.91 per km.
const TILES = [
  { label: "Latest mileage", value: "36.2 km/L" },
  { label: "Fuel this month", value: "₹1,840" },
  { label: "Fuel cost per km", value: "₹2.91" },
];

const MILEAGE = [34.3, 35.2, 34.8, 35.9, 36.0, 36.2];
const CHART = { width: 240, height: 104, min: 33.5, max: 36.5, pad: 8 };

const POINTS = MILEAGE.map((value, index) => ({
  x: CHART.pad + (index * (CHART.width - CHART.pad * 2)) / (MILEAGE.length - 1),
  y: CHART.height - CHART.pad - ((value - CHART.min) / (CHART.max - CHART.min)) * (CHART.height - CHART.pad * 2),
}));

function MileageTrend() {
  return (
    <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} className="my-auto h-auto w-full pt-3">
      {[0.2, 0.5, 0.8].map((position) => (
        <line
          key={position}
          x1="0"
          x2={CHART.width}
          y1={CHART.height * position}
          y2={CHART.height * position}
          stroke="var(--border)"
          strokeDasharray="3 4"
        />
      ))}
      <polyline
        points={POINTS.map(({ x, y }) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="var(--chart-1)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {POINTS.map(({ x, y }) => (
        <circle key={x} cx={x} cy={y} r="3.5" fill="var(--card)" stroke="var(--chart-1)" strokeWidth="2" />
      ))}
    </svg>
  );
}

export function DashboardPreview() {
  return (
    <Card
      role="img"
      aria-label="Example dashboard with sample data. Classic 350, odometer 18,642.7 km, latest mileage 36.2 km/L, fuel this month ₹1,840, fuel cost per km ₹2.91. Engine oil change is due soon and PUC expiry is coming up."
      className="overflow-hidden rounded-2xl shadow-2xl shadow-black/25"
    >
      <div className="flex items-center gap-3 border-b px-4 py-3.5 sm:px-5">
        <Bike className="h-5 w-5 shrink-0" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold">Classic 350</p>
          <p className="truncate text-xs text-muted-foreground">KA 05 AB 1234</p>
        </div>
        <Badge variant="outline" className="ml-auto shrink-0">Sample data</Badge>
        <span className="relative ml-1 shrink-0">
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">1</span>
        </span>
      </div>

      {/* Extra bottom padding on desktop, where the bike overlaps this edge. */}
      <div className="space-y-4 p-4 sm:space-y-5 sm:p-5 lg:pb-12">
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Odometer</p>
          <div className="flex items-end gap-2">
            <Odometer km={18642.7} />
            <span className="pb-1 text-sm font-medium text-muted-foreground">km</span>
          </div>
        </div>

        <div className="grid divide-y rounded-xl border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {TILES.map((tile) => (
            <div key={tile.label} className="flex items-baseline justify-between gap-2 px-4 py-2.5 sm:block sm:py-3">
              <p className="text-xs text-muted-foreground">{tile.label}</p>
              <p className="font-bold tabular-nums sm:mt-1 sm:text-lg">{tile.value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="flex flex-col rounded-xl border p-4">
            <p className="text-sm font-semibold">Mileage trend</p>
            <MileageTrend />
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-sm font-semibold">Reminders</p>
            <div className="mt-2 divide-y">
              <div className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm">Oil change</p>
                  <p className="text-xs text-muted-foreground">240 km left</p>
                </div>
                <Badge variant="warning" className="shrink-0">Due soon</Badge>
              </div>
              <div className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm">PUC expiry</p>
                  <p className="text-xs text-muted-foreground">38 days left</p>
                </div>
                <Badge variant="muted" className="shrink-0">Upcoming</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
