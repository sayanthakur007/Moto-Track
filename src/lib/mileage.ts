import { format, parseISO } from "date-fns";
import type { FuelLog } from "@/types/database";

/**
 * Full-tank-to-full-tank mileage engine (pure, testable).
 *
 * Worked example:
 *   odometer 1000 (10 L, full), 1150 (4 L, partial), 1250 (5 L, partial), 1400 (8 L, full)
 *   → one segment: distance = 1400 − 1000 = 400 km
 *   → fuel = 4 + 5 + 8 = 17 L (all entries AFTER A up to & INCLUDING B; A's own litres excluded)
 *   → mileage = 400 / 17 = 23.53 km/L
 */

export type MileageLog = Pick<
  FuelLog,
  "id" | "vehicle_id" | "filled_on" | "odometer_km" | "litres" | "total_amount" | "is_full_tank"
>;

export interface MileageSegment {
  vehicleId: string;
  fromLogId: string;
  toLogId: string;
  fromOdometer: number;
  toOdometer: number;
  distanceKm: number;
  fuelLitres: number;
  cost: number;
  mileage: number;
  fromDate: string;
  toDate: string;
}

/** Each vehicle has its own odometer, so logs are only ever compared within one vehicle. */
function logsByVehicle(logs: MileageLog[]): MileageLog[][] {
  const groups = new Map<string, MileageLog[]>();
  for (const log of logs) {
    const group = groups.get(log.vehicle_id);
    if (group) group.push(log);
    else groups.set(log.vehicle_id, [log]);
  }
  return [...groups.values()].map((group) => group.sort((a, b) => Number(a.odometer_km) - Number(b.odometer_km)));
}

function segmentsForVehicle(sorted: MileageLog[]): MileageSegment[] {
  const segments: MileageSegment[] = [];
  let from: MileageLog | null = null;
  let litres = 0;
  let cost = 0;
  for (const log of sorted) {
    if (from) {
      litres += Number(log.litres);
      cost += Number(log.total_amount);
    }
    if (!log.is_full_tank) continue;
    if (from) {
      const distance = Number(log.odometer_km) - Number(from.odometer_km);
      if (distance > 0 && litres > 0) {
        segments.push({
          vehicleId: log.vehicle_id,
          fromLogId: from.id,
          toLogId: log.id,
          fromOdometer: Number(from.odometer_km),
          toOdometer: Number(log.odometer_km),
          distanceKm: distance,
          fuelLitres: litres,
          cost,
          mileage: distance / litres,
          fromDate: from.filled_on,
          toDate: log.filled_on,
        });
      }
    }
    from = log;
    litres = 0;
    cost = 0;
  }
  return segments;
}

export function calculateSegments(logs: MileageLog[]): MileageSegment[] {
  const vehicles = logsByVehicle(logs);
  const segments = vehicles.flatMap(segmentsForVehicle);
  // With several vehicles, put the segments in date order so the last one is the most recent.
  return vehicles.length > 1 ? segments.sort((a, b) => a.toDate.localeCompare(b.toDate)) : segments;
}

/** Finds the segment that ends at a given fill-up. */
export function segmentsByLogId(logs: MileageLog[]): Map<string, MileageSegment> {
  return new Map(calculateSegments(logs).map((segment) => [segment.toLogId, segment]));
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function latestMileage(logs: MileageLog[]): number | null {
  return calculateSegments(logs).at(-1)?.mileage ?? null;
}

export function averageMileage(logs: MileageLog[]): number | null {
  const segments = calculateSegments(logs);
  if (segments.length === 0) return null;
  return sum(segments.map((s) => s.distanceKm)) / sum(segments.map((s) => s.fuelLitres));
}

export function costPerKm(logs: MileageLog[]): number | null {
  const segments = calculateSegments(logs);
  if (segments.length === 0) return null;
  return sum(segments.map((s) => s.cost)) / sum(segments.map((s) => s.distanceKm));
}

export function monthlyFuelSpend(logs: Pick<FuelLog, "filled_on" | "total_amount">[]): { month: string; label: string; amount: number }[] {
  const months = new Map<string, number>();
  for (const log of logs) {
    const month = log.filled_on.slice(0, 7);
    months.set(month, (months.get(month) ?? 0) + Number(log.total_amount));
  }
  return [...months.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, amount]) => ({ month, label: format(parseISO(`${month}-01`), "MMM yy"), amount }));
}

export function totalDistance(logs: MileageLog[]): number {
  return sum(logsByVehicle(logs).map((group) => Number(group[group.length - 1].odometer_km) - Number(group[0].odometer_km)));
}
