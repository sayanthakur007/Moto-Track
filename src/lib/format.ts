import { format, parseISO } from "date-fns";

export const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const inrPrecise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return inr.format(Number.isFinite(n) ? n : 0);
}

export function formatMoneyPrecise(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return inrPrecise.format(Number.isFinite(n) ? n : 0);
}

export function formatKm(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0)} km`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  try {
    return format(parseISO(value), "dd MMM yyyy");
  } catch {
    return value;
  }
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  try {
    return format(parseISO(value), "dd MMM yyyy, hh:mm a");
  } catch {
    return value;
  }
}

export function formatNumber(value: number | string | null | undefined, digits = 1): string {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: digits }).format(Number.isFinite(n) ? n : 0);
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

/** Today in the visitor's own time zone, as date inputs expect it. */
export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function vehicleName(vehicle: { brand: string; model: string } | null | undefined): string {
  return vehicle ? `${vehicle.brand} ${vehicle.model}` : "Unknown vehicle";
}
