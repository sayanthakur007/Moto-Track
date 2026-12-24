import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { PasswordForm } from "@/features/profile/components/PasswordForm";
import { AuthShell } from "./AuthShell";

export function ResetPasswordPage() {
  const navigate = useNavigate();
  return (
    <AuthShell title="Set a new password">
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Set a new password</h1>
          <CardDescription>Choose one you do not use anywhere else.</CardDescription>
        </CardHeader>
        {/* The reset link already signed this person in, so /login takes them on to their dashboard. */}
        <CardContent><PasswordForm submitLabel="Save new password" onSaved={() => navigate("/login", { replace: true })} /></CardContent>
      </Card>
    </AuthShell>
  );
}
