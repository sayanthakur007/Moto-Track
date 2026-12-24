import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormHint, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { notify, notifyFailure } from "@/lib/notify";
import { loadSupabase } from "@/lib/load-supabase";

const passwordSchema = z.object({
  password: z.string().min(6, "Use at least 6 characters"),
  confirm_password: z.string().min(1, "Type the password again"),
}).refine((values) => values.password === values.confirm_password, { message: "The passwords do not match", path: ["confirm_password"] });
type PasswordValues = z.infer<typeof passwordSchema>;

/** Used on the profile page and after a reset link. */
export function PasswordForm({ submitLabel, onSaved }: { submitLabel: string; onSaved?: () => void }) {
  const form = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema), defaultValues: { password: "", confirm_password: "" } });
  const saving = form.formState.isSubmitting;

  const save = async ({ password }: PasswordValues) => {
    const sb = await loadSupabase();
    const { error } = await sb.auth.updateUser({ password });
    if (error) {
      notifyFailure("Your password was not changed")(error);
      return;
    }
    form.reset();
    notify.success("Password changed", "Use the new one next time you sign in.");
    onSaved?.();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(save)} noValidate className="space-y-4">
        <FormField control={form.control} name="password" render={({ field }) => (
          <FormItem><FormLabel>New password</FormLabel><FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl><FormHint>At least 6 characters</FormHint></FormItem>
        )} />
        <FormField control={form.control} name="confirm_password" render={({ field }) => (
          <FormItem><FormLabel>New password again</FormLabel><FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl><FormHint /></FormItem>
        )} />
        <Button type="submit" className="w-full sm:w-auto" disabled={saving}>{saving && <Loader2 className="animate-spin" />}{saving ? "Saving…" : submitLabel}</Button>
      </form>
    </Form>
  );
}
