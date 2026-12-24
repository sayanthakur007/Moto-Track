import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createContactMessage } from "../api";
import { CONTACT_EMAIL, CONTACT_LIMITS } from "../constants";
import { contactSchema, type ContactFormValues } from "../schemas";
import { notify } from "@/lib/notify";

export function ContactForm() {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "" },
  });
  const messageLength = form.watch("message").length;
  const sending = form.formState.isSubmitting;

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await createContactMessage(values);
      form.reset();
      notify.success("Message sent", "Thank you for writing to us.");
    } catch (error) {
      // The form keeps its contents, so nobody has to retype their message.
      console.error("Contact form:", error);
      notify.error("Your message was not sent", `Please try again, or email ${CONTACT_EMAIL}.`);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel className="block">Name</FormLabel>
              <FormControl><Input autoComplete="name" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel className="block">Email</FormLabel>
              <FormControl><Input type="email" autoComplete="email" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <FormField control={form.control} name="message" render={({ field }) => (
          <FormItem>
            <div className="flex items-baseline justify-between gap-4">
              <FormLabel>Message</FormLabel>
              <FormDescription className={cn("text-xs tabular-nums", messageLength > CONTACT_LIMITS.message && "font-semibold text-destructive")}>
                {messageLength} of {CONTACT_LIMITS.message} characters
              </FormDescription>
            </div>
            <FormControl><Textarea rows={6} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={sending}>
          {sending && <Loader2 className="h-4 w-4 animate-spin" />}
          {sending ? "Sending…" : "Send message"}
        </Button>
      </form>
      {/* Loaded with the form, so the landing page itself does not carry the toast library. */}
      <Toaster />
    </Form>
  );
}
