import { useMemo, useState, type ReactNode } from "react";
import { format, parseISO } from "date-fns";
import { Printer, Receipt } from "lucide-react";
import { EmptyState, LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useVehicleSelection } from "@/contexts/VehicleContext";
import { useExpenses } from "@/features/expenses/hooks";
import { useFuelLogs } from "@/features/fuel/hooks";
import { useServiceRecords } from "@/features/service/hooks";
import { useVehicles } from "@/features/vehicles/hooks";
import { combineQueries } from "@/lib/combine-queries";
import { formatDate, formatKm, formatMoney, todayISO, vehicleName } from "@/lib/format";
import { averageMileage, latestMileage } from "@/lib/mileage";

const MONTHS = Array.from({ length: 12 }, (_, index) => ({ value: String(index + 1).padStart(2, "0"), label: format(new Date(2000, index, 1), "MMMM") }));
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const mileageText = (mileage: number | null) => (mileage === null ? "Not enough data" : `${mileage.toFixed(1)} km/L`);

export function ReportsPage() {
  const { selectedVehicle, inScope } = useVehicleSelection();
  const { data: vehicles } = useVehicles();
  const fuelLogs = useFuelLogs();
  const serviceRecords = useServiceRecords();
  const expenses = useExpenses();
  const { isPending, error, retry } = combineQueries(fuelLogs, serviceRecords, expenses);

  const [year, setYear] = useState(todayISO().slice(0, 4));
  const [month, setMonth] = useState(todayISO().slice(5, 7));
  const period = `${year}-${month}`;

  const years = useMemo(() => {
    const thisYear = Number(todayISO().slice(0, 4));
    const dates = [...(fuelLogs.data ?? []).map((log) => log.filled_on), ...(serviceRecords.data ?? []).map((record) => record.serviced_on), ...(expenses.data ?? []).map((expense) => expense.spent_on)];
    const first = Math.min(thisYear, ...dates.map((date) => Number(date.slice(0, 4))));
    return Array.from({ length: thisYear - first + 1 }, (_, index) => String(thisYear - index));
  }, [fuelLogs.data, serviceRecords.data, expenses.data]);

  const allFuel = useMemo(() => fuelLogs.data?.filter((log) => inScope(log.vehicle_id)) ?? [], [fuelLogs.data, inScope]);
  const fuel = allFuel.filter((log) => log.filled_on.startsWith(period));
  const service = (serviceRecords.data ?? []).filter((record) => inScope(record.vehicle_id) && record.serviced_on.startsWith(period));
  const other = (expenses.data ?? []).filter((expense) => inScope(expense.vehicle_id) && expense.spent_on.startsWith(period));

  const fuelTotal = sum(fuel.map((log) => log.total_amount));
  const serviceTotal = sum(service.map((record) => record.total_cost));
  const byCategory = new Map<string, number>();
  if (fuelTotal > 0) byCategory.set("Fuel", fuelTotal);
  if (serviceTotal > 0) byCategory.set("Service", serviceTotal);
  other.forEach((expense) => byCategory.set(expense.category, (byCategory.get(expense.category) ?? 0) + expense.amount));
  const total = sum([...byCategory.values()]);

  const nameOf = (id: string) => vehicleName(vehicles?.find((vehicle) => vehicle.id === id));
  const isEmpty = fuel.length + service.length + other.length === 0;
  const title = format(parseISO(`${period}-01`), "MMMM yyyy");

  return (
    <>
      <PageHeader
        title="Reports"
        description="One month at a time, ready to print or save as a PDF."
        actions={
          <>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-36" aria-label="Month"><SelectValue /></SelectTrigger>
              <SelectContent>{MONTHS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-24" aria-label="Year"><SelectValue /></SelectTrigger>
              <SelectContent>{years.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
            </Select>
            <Button disabled={isEmpty} onClick={() => window.print()}><Printer /> Print or save as PDF</Button>
          </>
        }
      />

      {error ? <LoadError error={error} onRetry={retry} /> : isPending ? <ContentSkeleton /> : isEmpty ? (
        <EmptyState icon={Receipt} title={`Nothing recorded in ${title}`} description="Choose another month, or add the fuel, services and expenses from this one." />
      ) : (
        <article className="print-area space-y-8 rounded-xl border bg-card p-4 sm:p-6 lg:p-8">
          <header>
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">{selectedVehicle ? `${vehicleName(selectedVehicle)}, ${selectedVehicle.registration_number}` : "All vehicles"}</p>
          </header>

          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h3 className="font-semibold">Spend by category</h3>
              <dl className="mt-3 divide-y tabular-nums">
                {[...byCategory].sort((a, b) => b[1] - a[1]).map(([name, amount]) => (
                  <div key={name} className="flex justify-between py-2 text-sm"><dt>{name}</dt><dd>{formatMoney(amount)}</dd></div>
                ))}
                <div className="flex justify-between py-2 font-bold"><dt>Total</dt><dd>{formatMoney(total)}</dd></div>
              </dl>
            </section>
            <section>
              <h3 className="font-semibold">Mileage</h3>
              <dl className="mt-3 divide-y tabular-nums">
                <div className="flex justify-between py-2 text-sm"><dt>Latest</dt><dd>{mileageText(latestMileage(allFuel))}</dd></div>
                <div className="flex justify-between py-2 text-sm"><dt>Average, all entries</dt><dd>{mileageText(averageMileage(allFuel))}</dd></div>
              </dl>
            </section>
          </div>

          <ReportTable title="Fuel" columns={["Date", "Vehicle", "Odometer", "Total"]} rows={fuel.map((log) => [log.id, formatDate(log.filled_on), nameOf(log.vehicle_id), formatKm(log.odometer_km), formatMoney(log.total_amount)])} />
          <ReportTable title="Service" columns={["Date", "Vehicle", "Work", "Total"]} rows={service.map((record) => [record.id, formatDate(record.serviced_on), nameOf(record.vehicle_id), record.category, formatMoney(record.total_cost)])} />
          <ReportTable title="Other expenses" columns={["Date", "Vehicle", "Category", "Amount"]} rows={other.map((expense) => [expense.id, formatDate(expense.spent_on), nameOf(expense.vehicle_id), expense.category, formatMoney(expense.amount)])} />
        </article>
      )}
    </>
  );
}

/** The first value of each row is its id. The last column holds the amounts. */
function ReportTable({ title, columns, rows }: { title: string; columns: string[]; rows: string[][] }): ReactNode {
  if (rows.length === 0) return null;
  const last = columns.length - 1;
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      <Table className="mt-2">
        <TableHeader>
          <TableRow>{columns.map((column, index) => <TableHead key={column} className={index === last ? "px-0 text-right" : "pl-0 pr-3"}>{column}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([id, ...cells]) => (
            <TableRow key={id}>{cells.map((cell, index) => <TableCell key={columns[index]} className={index === last ? "px-0 py-3 text-right align-top font-semibold tabular-nums" : "whitespace-normal py-3 pl-0 pr-3 align-top"}>{cell}</TableCell>)}</TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
