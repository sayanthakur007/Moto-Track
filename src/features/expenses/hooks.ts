import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatMoney } from "@/lib/format";
import { notify, notifyFailure } from "@/lib/notify";
import type { ExpenseInsert, OwnExpense } from "@/types/database";
import { createExpense, deleteExpense, fetchExpenses, updateExpense } from "./api";

export const expenseKeys = {
  all: ["expenses"] as const,
  list: () => [...expenseKeys.all, "list"] as const,
};

export function useExpenses() {
  return useQuery({ queryKey: expenseKeys.list(), queryFn: fetchExpenses });
}

const summary = (expense: OwnExpense) => `${expense.category}, ${formatMoney(expense.amount)}`;

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ExpenseInsert) => createExpense(payload),
    onSuccess: (saved) => {
      void qc.invalidateQueries({ queryKey: expenseKeys.all });
      notify.success("Expense added", summary(saved));
    },
    onError: notifyFailure("The expense was not saved"),
  });
}

export function useUpdateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ExpenseInsert }) => updateExpense(id, payload),
    onSuccess: (saved) => {
      void qc.invalidateQueries({ queryKey: expenseKeys.all });
      notify.success("Expense updated", summary(saved));
    },
    onError: notifyFailure("The changes were not saved"),
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteExpense(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: expenseKeys.all });
      notify.success("Expense deleted");
    },
    onError: notifyFailure("The expense was not deleted"),
  });
}
