import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** One for each of the seven expense categories. */
export const CHART_COLORS = Array.from({ length: 7 }, (_, index) => `var(--chart-${index + 1})`);
export const CHART_HEIGHT = 260;

interface ChartCardProps {
  title: string;
  description: string;
  /** Shown in place of the chart when there is nothing to draw yet. */
  empty: string | null;
  legend?: { name: string; color: string }[];
  children: ReactNode;
}

export function ChartCard({ title, description, empty, legend = [], children }: ChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold leading-none tracking-tight">{title}</h2>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {empty ? <p className="flex items-center justify-center text-center text-sm text-muted-foreground" style={{ height: CHART_HEIGHT }}>{empty}</p> : children}
        {!empty && legend.length > 0 && (
          <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs">
            {legend.map(({ name, color }) => (
              <li key={name} className="flex items-center gap-1.5"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{name}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Holds the space while the chart library loads, so nothing jumps when the charts appear. */
export function ChartsSkeleton({ count }: { count: number }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2" role="status">
      <span className="sr-only">Loading charts</span>
      {Array.from({ length: count }, (_, index) => <Skeleton key={index} className="h-[23.5rem]" />)}
    </div>
  );
}
