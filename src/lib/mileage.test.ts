import { describe, expect, it } from "vitest";
import { averageMileage, calculateSegments, costPerKm, latestMileage, segmentsByLogId, totalDistance } from "./mileage";
import type { FuelLog } from "@/types/database";

function log(odometer_km: number, litres: number, is_full_tank: boolean, id = `l-${odometer_km}`): FuelLog {
  return {
    id,
    user_id: "u1",
    vehicle_id: "v1",
    filled_on: "2026-01-01",
    odometer_km,
    litres,
    price_per_litre: 100,
    total_amount: litres * 100,
    is_full_tank,
    notes: null,
    created_at: "2026-01-01T00:00:00Z",
  };
}

describe("mileage engine", () => {
  it("computes the worked example: 400 km / 17 L = 23.53 km/L", () => {
    const logs = [log(1000, 10, true), log(1150, 4, false), log(1250, 5, false), log(1400, 8, true)];
    const segments = calculateSegments(logs);
    expect(segments).toHaveLength(1);
    expect(segments[0].distanceKm).toBe(400);
    expect(segments[0].fuelLitres).toBe(17);
    expect(segments[0].mileage).toBeCloseTo(23.53, 2);
    expect(latestMileage(logs)).toBeCloseTo(23.53, 2);
    expect(averageMileage(logs)).toBeCloseTo(23.53, 2);
  });

  it("returns null when only partial fills exist", () => {
    const logs = [log(1000, 10, false), log(1200, 8, false), log(1400, 9, false)];
    expect(calculateSegments(logs)).toEqual([]);
    expect(latestMileage(logs)).toBeNull();
    expect(averageMileage(logs)).toBeNull();
  });

  it("skips segments with non-positive distance (odometer error)", () => {
    const logs = [log(1400, 10, true, "a"), log(1400, 8, true, "b"), log(1600, 8, true, "c")];
    const segments = calculateSegments(logs);
    // First pair has distance 0 → skipped; second pair is valid.
    expect(segments).toHaveLength(1);
    expect(segments[0].distanceKm).toBe(200);
    expect(segments[0].fuelLitres).toBe(8);
  });

  it("keeps every vehicle on its own odometer", () => {
    const car = (odometer: number, litres: number) => ({ ...log(odometer, litres, true, `car-${odometer}`), vehicle_id: "car", filled_on: "2026-02-01" });
    const logs = [log(1000, 10, true), log(1400, 10, true), car(8900, 30), car(9300, 25)];
    expect(totalDistance(logs)).toBe(800);
    expect(averageMileage(logs)).toBeCloseTo(800 / 35, 5);
    expect(latestMileage(logs)).toBe(16);
  });

  it("works out cost per km from the whole segment, partial fills included", () => {
    const logs = [log(1000, 10, true), log(1150, 4, false), log(1250, 5, false), log(1400, 8, true)];
    expect(costPerKm(logs)).toBeCloseTo(1700 / 400, 5);
    expect(segmentsByLogId(logs).get("l-1400")?.cost).toBe(1700);
  });
});
