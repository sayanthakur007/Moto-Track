import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { z } from "zod";
import { Loader2, MailCheck } from "lucide-react";
import { AuthShell } from "./AuthShell";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { notify } from "@/lib/notify";

const schema = z.object({ email: z.string().email("Enter a valid email") });
type Values = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = async (values: Values) => {
    setSubmitting(true);
    try {
      await resetPassword(values.email);
      setSent(true);
      notify.success("Password reset email sent");
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Could not send reset email");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Reset your password">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Reset your password</h1>
          <CardDescription>Enter your account email and we will send you a reset link.</CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-success/15 text-success"><MailCheck className="h-7 w-7" /></div>
              <p className="font-semibold">Check your inbox</p>
              <p className="mt-1 text-sm text-muted-foreground">If an account exists for that email, a reset link is on its way. Open it in the browser where you requested it.</p>
              <Button variant="outline" className="mt-5" asChild><Link to="/login">Back to sign in</Link></Button>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" autoComplete="email" placeholder="you@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send reset link
                </Button>
              </form>
            </Form>
          )}
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Remembered it? <Link to="/login" className="font-semibold text-link hover:underline">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
