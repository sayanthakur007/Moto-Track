import { formatDate, formatKm } from "@/lib/format";
import { calculateSegments, type MileageLog } from "@/lib/mileage";
import type { OwnFuelLog } from "@/types/database";

type Reading = Pick<OwnFuelLog, "filled_on" | "odometer_km">;

/**
 * Compares a reading with the same vehicle's other entries by date, so older receipts can
 * still be added later. Returns what is wrong, or null.
 */
export function findOdometerConflict(others: Reading[], filledOn: string, odometerKm: number): string | null {
  const same = others.find((log) => log.odometer_km === odometerKm);
  if (same) return `You already have an entry at ${formatKm(odometerKm)}, on ${formatDate(same.filled_on)}.`;
  const higherBefore = others.find((log) => log.filled_on < filledOn && log.odometer_km > odometerKm);
  if (higherBefore) return `Lower than the ${formatKm(higherBefore.odometer_km)} you entered for ${formatDate(higherBefore.filled_on)}.`;
  const lowerAfter = others.find((log) => log.filled_on > filledOn && log.odometer_km < odometerKm);
  if (lowerAfter) return `Higher than the ${formatKm(lowerAfter.odometer_km)} you entered for ${formatDate(lowerAfter.filled_on)}.`;
  return null;
}

/** km/L this entry would complete, or null when it does not close a full-tank segment. */
export function mileageWith(others: MileageLog[], entry: MileageLog): number | null {
  return calculateSegments([...others, entry]).find((segment) => segment.toLogId === entry.id)?.mileage ?? null;
}

export const isUnusualMileage = (mileage: number) => mileage < 10 || mileage > 120;

/** The most recent price paid for this vehicle, or for any vehicle when it has no entries yet. Expects newest first. */
export function lastFuelPrice(logs: Pick<OwnFuelLog, "vehicle_id" | "price_per_litre">[], vehicleId: string): number | null {
  return (logs.find((log) => log.vehicle_id === vehicleId) ?? logs[0])?.price_per_litre ?? null;
}
