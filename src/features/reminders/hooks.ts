import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify, notifyFailure } from "@/lib/notify";
import type { OwnReminder, ReminderInsert } from "@/types/database";
import { createReminder, deleteReminder, fetchReminders, updateReminder } from "./api";

export const reminderKeys = {
  all: ["reminders"] as const,
  list: () => [...reminderKeys.all, "list"] as const,
};

export function useReminders() {
  return useQuery({ queryKey: reminderKeys.list(), queryFn: fetchReminders });
}

export function useCreateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReminderInsert) => createReminder(payload),
    onSuccess: (saved) => {
      void qc.invalidateQueries({ queryKey: reminderKeys.all });
      notify.success("Reminder set", saved.title);
    },
    onError: notifyFailure("The reminder was not saved"),
  });
}

export function useUpdateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ReminderInsert> }) => updateReminder(id, payload),
    onSuccess: (saved) => {
      void qc.invalidateQueries({ queryKey: reminderKeys.all });
      notify.success("Reminder updated", saved.title);
    },
    onError: notifyFailure("The changes were not saved"),
  });
}

/** Ticks a reminder off straight away and puts it back if the save fails. */
export function useMarkReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isDone }: { id: string; isDone: boolean }) => updateReminder(id, { is_done: isDone }),
    onMutate: async ({ id, isDone }) => {
      await qc.cancelQueries({ queryKey: reminderKeys.list() });
      const before = qc.getQueryData<OwnReminder[]>(reminderKeys.list());
      qc.setQueryData<OwnReminder[]>(reminderKeys.list(), (list) => list?.map((r) => (r.id === id ? { ...r, is_done: isDone } : r)));
      return { before };
    },
    onSuccess: (saved) => notify.success(saved.is_done ? "Marked as done" : "Moved back to active", saved.title),
    onError: (error, _change, context) => {
      qc.setQueryData(reminderKeys.list(), context?.before);
      notifyFailure("The reminder was not updated")(error);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: reminderKeys.all }),
  });
}

export function useDeleteReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReminder(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: reminderKeys.all });
      notify.success("Reminder deleted");
    },
    onError: notifyFailure("The reminder was not deleted"),
  });
}
