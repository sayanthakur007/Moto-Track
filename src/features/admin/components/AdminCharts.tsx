import { useMemo } from "react";
import { format, subMonths } from "date-fns";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS, CHART_HEIGHT, ChartCard } from "@/components/shared/ChartCard";
import { VEHICLE_TYPE_LABELS } from "@/features/vehicles/constants";
import type { Vehicle } from "@/types/database";
import type { AdminProfile } from "../api";

const TICK = { fontSize: 12 };

const countBy = (values: string[]) => {
  const counts = new Map<string, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  return [...counts].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
};

export function AdminCharts({ profiles, vehicles }: { profiles: AdminProfile[]; vehicles: Vehicle[] }) {
  const signups = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(new Date(), 5 - index);
    const key = format(month, "yyyy-MM");
    return { label: format(month, "MMM yy"), count: profiles.filter((profile) => profile.created_at.startsWith(key)).length };
  }), [profiles]);
  const byType = useMemo(() => countBy(vehicles.map((vehicle) => VEHICLE_TYPE_LABELS[vehicle.vehicle_type])), [vehicles]);
  const topBrands = useMemo(() => countBy(vehicles.map((vehicle) => vehicle.brand)).slice(0, 6), [vehicles]);
  const noVehicles = vehicles.length === 0 ? "No vehicles have been added yet." : null;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="New signups" description="Per month, last 6 months" empty={null}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={signups} margin={{ left: -24, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" tick={TICK} />
            <YAxis tick={TICK} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" name="Signups" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={64} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Vehicles by type" description="Across all users" empty={noVehicles} legend={byType.map(({ name }, index) => ({ name, color: CHART_COLORS[index] }))}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <PieChart>
            <Pie data={byType} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
              {byType.map(({ name }, index) => <Cell key={name} fill={CHART_COLORS[index]} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Top brands" description="Most vehicles added" empty={noVehicles}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={topBrands} layout="vertical" margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis type="number" tick={TICK} allowDecimals={false} />
            <YAxis type="category" dataKey="name" tick={TICK} width={100} />
            <Tooltip />
            <Bar dataKey="value" name="Vehicles" fill="var(--chart-2)" radius={[0, 6, 6, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
