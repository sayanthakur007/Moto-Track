import { describe, expect, it } from "vitest";
import { parseNumber, toFieldText } from "@/lib/numbers";
import { findOdometerConflict, isUnusualMileage, lastFuelPrice } from "./checks";

const entry = (filled_on: string, odometer_km: number) => ({ filled_on, odometer_km });

describe("odometer checks", () => {
  const others = [entry("2026-03-10", 1200), entry("2026-03-20", 1500)];

  it("accepts a reading that fits between the entries around it", () => {
    expect(findOdometerConflict(others, "2026-03-25", 1800)).toBeNull();
    expect(findOdometerConflict(others, "2026-03-15", 1350)).toBeNull();
    expect(findOdometerConflict(others, "2026-03-01", 900)).toBeNull();
  });

  it("explains readings that contradict an earlier or later entry", () => {
    expect(findOdometerConflict(others, "2026-03-25", 1400)).toContain("Lower than the 1,500 km");
    expect(findOdometerConflict(others, "2026-03-15", 1600)).toContain("Higher than the 1,500 km");
  });

  it("reports a reading that is already used", () => {
    expect(findOdometerConflict(others, "2026-03-25", 1500)).toContain("already have an entry at 1,500 km");
  });

  it("treats mileage outside 10 to 120 km/L as unusual", () => {
    expect([9.9, 10, 120, 120.1].map(isUnusualMileage)).toEqual([true, false, false, true]);
  });
});

describe("fuel form defaults and numbers", () => {
  it("offers the last price for the vehicle, or else the last price paid", () => {
    const logs = [{ vehicle_id: "car", price_per_litre: 95 }, { vehicle_id: "bike", price_per_litre: 103 }];
    expect(lastFuelPrice(logs, "bike")).toBe(103);
    expect(lastFuelPrice(logs, "new")).toBe(95);
    expect(lastFuelPrice([], "bike")).toBeNull();
  });

  it("reads numbers the way people type them", () => {
    expect(["1,250", "1,23,456.50", "12.5", "12,5", " 7 "].map(parseNumber)).toEqual([1250, 123456.5, 12.5, 12.5, 7]);
    expect(parseNumber("")).toBeNaN();
    expect([1030, 4.854, 51.5].map(toFieldText)).toEqual(["1030", "4.85", "51.5"]);
  });
});
