export type Role = "user" | "admin";
export type VehicleType = "motorcycle" | "scooter" | "car";
export type ReminderKind = "service" | "oil" | "insurance" | "puc" | "custom";
export type ServiceCategory =
  | "Engine oil"
  | "Oil filter"
  | "Air filter"
  | "Brake pads"
  | "Chain clean & lube"
  | "Battery"
  | "Tyres"
  | "General service"
  | "Other";
export type ExpenseCategory = "Insurance" | "PUC" | "Parking" | "Toll" | "Accessories" | "Fine" | "Other";

export interface Profile {
  id: string;
  full_name: string | null;
  role: Role;
  avatar_url: string | null;
  created_at: string;
}

/** The signed-in person's profile, as the app reads it. */
export type OwnProfile = Omit<Profile, "created_at">;

/** The only profile columns the app may write. Roles are changed in SQL and never sent from here. */
export type ProfileUpdate = Partial<Pick<Profile, "full_name" | "avatar_url">>;

/** Reference list behind the vehicle picker. Read-only for signed-in users. */
export interface VehicleModel {
  id: string;
  brand: string;
  model: string;
  vehicle_type: VehicleType;
}

export interface Vehicle {
  id: string;
  user_id: string;
  vehicle_type: VehicleType;
  brand: string;
  model: string;
  registration_number: string;
  purchase_date: string | null;
  current_odometer_km: number;
  created_at: string;
}

export interface FuelLog {
  id: string;
  user_id: string;
  vehicle_id: string;
  filled_on: string;
  odometer_km: number;
  litres: number;
  price_per_litre: number;
  total_amount: number;
  is_full_tank: boolean;
  notes: string | null;
  created_at: string;
}

export interface ServiceRecord {
  id: string;
  user_id: string;
  vehicle_id: string;
  serviced_on: string;
  odometer_km: number;
  service_centre: string | null;
  category: ServiceCategory;
  work_performed: string | null;
  labour_cost: number;
  parts_cost: number;
  total_cost: number; // generated column — never send on insert/update
  invoice_path: string | null;
  notes: string | null;
  created_at: string;
}

export interface ServicePart {
  id: string;
  user_id: string;
  service_id: string;
  part_name: string;
  cost: number;
}

export interface Expense {
  id: string;
  user_id: string;
  vehicle_id: string;
  spent_on: string;
  category: ExpenseCategory;
  amount: number;
  description: string | null;
  created_at: string;
}

export interface Reminder {
  id: string;
  user_id: string;
  vehicle_id: string;
  title: string;
  kind: ReminderKind;
  due_date: string | null;
  due_odometer_km: number | null;
  is_done: boolean;
  created_at: string;
}

// Written by the public contact form, read by admins only.
export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export type ContactMessageInsert = Pick<ContactMessage, "name" | "email" | "message">;

// The user app never shows these two columns, so it does not ask for them either.
type Unlisted = "user_id" | "created_at";
export type OwnVehicle = Omit<Vehicle, Unlisted>;
export type OwnFuelLog = Omit<FuelLog, Unlisted>;
export type OwnServiceRecord = Omit<ServiceRecord, Unlisted>;
export type OwnServicePart = Pick<ServicePart, "id" | "part_name" | "cost">;
export type OwnExpense = Omit<Expense, Unlisted>;
export type OwnReminder = Omit<Reminder, Unlisted>;

// Insert payloads — user_id is defaulted by the DB (auth.uid()), never sent from the client.
export type VehicleInsert = Omit<Vehicle, "id" | "user_id" | "created_at">;
export type FuelLogInsert = Omit<FuelLog, "id" | "user_id" | "created_at">;
export type ServiceRecordInsert = Omit<ServiceRecord, "id" | "user_id" | "created_at" | "total_cost">;
export type ServicePartInsert = Pick<ServicePart, "part_name" | "cost">;
export type ExpenseInsert = Omit<Expense, "id" | "user_id" | "created_at">;
export type ReminderInsert = Omit<Reminder, "id" | "user_id" | "created_at">;
