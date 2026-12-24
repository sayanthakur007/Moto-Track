import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormHint, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { notify, reasonFor } from "@/lib/notify";

const nameSchema = z.object({ full_name: z.string().trim().min(2, "Enter your full name").max(100, "Keep it under 100 characters") });
type NameValues = z.infer<typeof nameSchema>;

export function NameForm() {
  const { user, profile, displayName, hasName, updateProfile } = useAuth();
  // The name given at sign-up is offered when the profile itself has none.
  const suggested = profile?.full_name?.trim() || String(user?.user_metadata?.full_name ?? "");
  const form = useForm<NameValues>({ resolver: zodResolver(nameSchema), values: { full_name: suggested } });
  const saving = form.formState.isSubmitting;

  useEffect(() => {
    if (window.location.hash === "#name") form.setFocus("full_name");
  }, [form]);

  const save = async ({ full_name }: NameValues) => {
    try {
      await updateProfile({ full_name });
      notify.success("Name saved", `You now appear as ${full_name}.`);
    } catch (error) {
      form.setError("full_name", { message: `Your name was not saved. ${reasonFor(error)}` });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(save)} noValidate>
        <FormField control={form.control} name="full_name" render={({ field }) => (
          <FormItem>
            <FormLabel>Full name</FormLabel>
            <div className="flex flex-col gap-3 sm:flex-row">
              <FormControl><Input autoComplete="name" autoCapitalize="words" {...field} /></FormControl>
              <Button type="submit" className="shrink-0" disabled={saving}>{saving && <Loader2 className="animate-spin" />}{saving ? "Saving…" : "Save name"}</Button>
            </div>
            <FormHint>{!hasName && displayName && `Without a name, MotoTrack shows “${displayName}”.`}</FormHint>
          </FormItem>
        )} />
      </form>
    </Form>
  );
}
