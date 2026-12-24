import { z } from "zod";
import { optionalText, pastDate, requiredNumber, requiredText } from "@/lib/form-schema";
import { EXPENSE_CATEGORIES } from "./constants";

export const expenseSchema = z.object({
  vehicle_id: requiredText("Choose a vehicle"),
  category: z.enum(EXPENSE_CATEGORIES, "Choose a category"),
  amount: requiredNumber("Enter the amount"),
  spent_on: pastDate("Enter the date"),
  description: optionalText,
});

export type ExpenseFormInput = z.input<typeof expenseSchema>;
export type ExpenseFormValues = z.output<typeof expenseSchema>;
