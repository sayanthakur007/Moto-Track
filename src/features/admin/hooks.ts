import { useQuery } from "@tanstack/react-query";
import { fetchAllExpenses, fetchAllFuelLogs, fetchAllProfiles, fetchAllServiceRecords, fetchAllVehicles } from "./api";

export const adminKeys = {
  all: ["admin"] as const,
  profiles: () => [...adminKeys.all, "profiles"] as const,
  vehicles: () => [...adminKeys.all, "vehicles"] as const,
  fuel: () => [...adminKeys.all, "fuel"] as const,
  service: () => [...adminKeys.all, "service"] as const,
  expenses: () => [...adminKeys.all, "expenses"] as const,
};

export function useAdminProfiles() { return useQuery({ queryKey: adminKeys.profiles(), queryFn: fetchAllProfiles }); }
export function useAdminVehicles() { return useQuery({ queryKey: adminKeys.vehicles(), queryFn: fetchAllVehicles }); }
export function useAdminFuelLogs() { return useQuery({ queryKey: adminKeys.fuel(), queryFn: fetchAllFuelLogs }); }
export function useAdminServiceRecords() { return useQuery({ queryKey: adminKeys.service(), queryFn: fetchAllServiceRecords }); }
export function useAdminExpenses() { return useQuery({ queryKey: adminKeys.expenses(), queryFn: fetchAllExpenses }); }
