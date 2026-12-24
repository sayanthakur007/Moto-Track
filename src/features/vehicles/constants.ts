import type { VehicleType } from "@/types/database";

export const VEHICLE_TYPES = ["motorcycle", "scooter", "car"] as const satisfies readonly VehicleType[];

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = { motorcycle: "Motorcycle", scooter: "Scooter", car: "Car" };
