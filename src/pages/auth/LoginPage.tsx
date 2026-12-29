import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "./AuthShell";
import { useAuth } from "@/contexts/AuthContext";
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notify } from "@/lib/notify";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"user" | "admin">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const busy = submitting || googleLoading;

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    setSubmitting(true);
    try {
      await signIn(values.email, values.password, tab);
      notify.success(tab === "admin" ? "Welcome back, admin" : "Welcome back");
      navigate(tab === "admin" ? "/admin" : "/app", { replace: true });
    } catch (e) {
      notify.error(e instanceof Error ? e.message : "Sign-in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Sign in">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Welcome back</h1>
          <CardDescription>Sign in to your MotoTrack account.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as "user" | "admin")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="user">User Login</TabsTrigger>
              <TabsTrigger value="admin">Admin Login</TabsTrigger>
            </TabsList>
            <TabsContent value={tab} className="mt-5" tabIndex={-1}>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" autoComplete="email" placeholder="you@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <div className="relative">
                        <FormControl><Input type={showPassword ? "text" : "password"} autoComplete="current-password" {...field} className="pr-11" /></FormControl>
                          <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="flex items-center justify-between text-sm">
                    <span />
                    <Link to="/forgot-password" className="font-medium text-link hover:underline">Forgot password?</Link>
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {tab === "admin" ? "Sign in as admin" : "Sign in"}
                  </Button>
                </form>
              </Form>
              {tab === "user" && (
                <>
                  <GoogleSignInButton disabled={submitting} onLoadingChange={setGoogleLoading} />
                  <p className="mt-5 text-center text-sm text-muted-foreground">
                    New to MotoTrack? <Link to="/register" className="font-semibold text-link hover:underline">Create an account</Link>
                  </p>
                </>
              )}
              {tab === "admin" && (
                <p className="mt-5 text-center text-sm text-muted-foreground">Admin accounts are set up by the site owner.</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </AuthShell>
  );
}
