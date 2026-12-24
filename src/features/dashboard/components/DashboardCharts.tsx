import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS, CHART_HEIGHT, ChartCard } from "@/components/shared/ChartCard";
import { formatDate, formatMoney, vehicleName } from "@/lib/format";
import { calculateSegments, monthlyFuelSpend } from "@/lib/mileage";
import type { OwnExpense, OwnFuelLog, OwnServiceRecord, OwnVehicle } from "@/types/database";
import { format, parseISO } from "date-fns";

interface DashboardChartsProps {
  vehicles: OwnVehicle[];
  fuel: OwnFuelLog[];
  service: OwnServiceRecord[];
  expenses: OwnExpense[];
}

const TICK = { fontSize: 12 };
const SPEND = [
  { key: "fuel", name: "Fuel", color: "var(--chart-1)" },
  { key: "service", name: "Service", color: "var(--chart-2)" },
  { key: "other", name: "Other", color: "var(--chart-3)" },
] as const;

const money = (value: unknown) => formatMoney(Number(value));

/** One line per vehicle, because a car and a scooter share no meaningful average. */
function useMileageTrend(fuel: OwnFuelLog[], vehicles: OwnVehicle[]) {
  return useMemo(() => {
    const segments = calculateSegments(fuel).slice(-12);
    const points = segments.map((segment) => ({ label: formatDate(segment.toDate), [segment.vehicleId]: Math.round(segment.mileage * 10) / 10 }));
    const lines = vehicles
      .filter((vehicle) => segments.some((segment) => segment.vehicleId === vehicle.id))
      .map((vehicle, index) => ({ id: vehicle.id, name: vehicleName(vehicle), color: CHART_COLORS[index % CHART_COLORS.length] }));
    return { points, lines };
  }, [fuel, vehicles]);
}

function useMonthlySpend({ fuel, service, expenses }: DashboardChartsProps) {
  return useMemo(() => {
    const months = new Map<string, { month: string; fuel: number; service: number; other: number }>();
    const add = (date: string, kind: "fuel" | "service" | "other", amount: number) => {
      const month = date.slice(0, 7);
      const entry = months.get(month) ?? { month, fuel: 0, service: 0, other: 0 };
      entry[kind] += amount;
      months.set(month, entry);
    };
    fuel.forEach((log) => add(log.filled_on, "fuel", log.total_amount));
    service.forEach((record) => add(record.serviced_on, "service", record.total_cost));
    expenses.forEach((expense) => add(expense.spent_on, "other", expense.amount));
    return [...months.values()]
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-8)
      .map((entry) => ({ ...entry, label: format(parseISO(`${entry.month}-01`), "MMM yy") }));
  }, [fuel, service, expenses]);
}

export function DashboardCharts(props: DashboardChartsProps) {
  const { vehicles, fuel, expenses } = props;
  const trend = useMileageTrend(fuel, vehicles);
  const monthlySpend = useMonthlySpend(props);
  const monthlyFuel = useMemo(() => monthlyFuelSpend(fuel), [fuel]);
  const byCategory = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((expense) => totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount));
    return [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [expenses]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Mileage trend" description="km/L between full tanks" empty={trend.points.length === 0 ? "Add two full-tank entries to see your mileage here." : null} legend={trend.lines.length > 1 ? trend.lines : []}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <LineChart data={trend.points} margin={{ left: -20, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" tick={TICK} minTickGap={24} />
            <YAxis tick={TICK} />
            <Tooltip formatter={(value) => `${value} km/L`} />
            {trend.lines.map((line) => <Line key={line.id} type="monotone" dataKey={line.id} name={line.name} stroke={line.color} strokeWidth={2} dot={{ r: 3 }} connectNulls />)}
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Monthly fuel spend" description="Last 12 months with entries" empty={monthlyFuel.length === 0 ? "Fuel you log will be added up by month here." : null}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={monthlyFuel} margin={{ left: -8, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" tick={TICK} />
            <YAxis tick={TICK} />
            <Tooltip formatter={money} />
            <Bar dataKey="amount" name="Fuel" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={64} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Expenses by category" description="Everything except fuel and service" empty={byCategory.length === 0 ? "Insurance, tolls, parking and other costs show up here." : null} legend={byCategory.map(({ name }, index) => ({ name, color: CHART_COLORS[index % CHART_COLORS.length] }))}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <PieChart>
            <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
              {byCategory.map(({ name }, index) => <Cell key={name} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={money} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Total spend" description="Fuel, service and other costs by month" empty={monthlySpend.length === 0 ? "Your monthly running costs will build up here." : null} legend={[...SPEND]}>
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <BarChart data={monthlySpend} margin={{ left: -8, right: 8, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" tick={TICK} />
            <YAxis tick={TICK} />
            <Tooltip formatter={money} />
            {SPEND.map(({ key, name, color }) => <Bar key={key} dataKey={key} name={name} stackId="spend" fill={color} maxBarSize={64} />)}
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
