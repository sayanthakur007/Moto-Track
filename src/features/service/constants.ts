import type { ServiceCategory } from "@/types/database";

export const SERVICE_CATEGORIES = [
  "Engine oil",
  "Oil filter",
  "Air filter",
  "Brake pads",
  "Chain clean & lube",
  "Battery",
  "Tyres",
  "General service",
  "Other",
] as const satisfies readonly ServiceCategory[];

export const INVOICE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const INVOICE_MAX_BYTES = 5 * 1024 * 1024;
