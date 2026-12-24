import type { ReactNode } from "react";
import { LoadError } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { ContentSkeleton } from "@/components/shared/PageSkeleton";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { CONTACT_EMAIL } from "@/features/contact/constants";
import { AvatarEditor } from "@/features/profile/components/AvatarEditor";
import { NameForm } from "@/features/profile/components/NameForm";
import { PasswordForm } from "@/features/profile/components/PasswordForm";

function Section({ title, description, children }: { title: string; description: ReactNode; children?: ReactNode }) {
  return (
    <Card>
      <CardHeader><h2 className="font-semibold leading-none tracking-tight">{title}</h2><CardDescription>{description}</CardDescription></CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </Card>
  );
}

export function ProfilePage() {
  const { user, displayName, profileError, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <>
      <PageHeader title="Profile & Settings" description="Your name, picture, password and display settings." />
      {profileError ? <LoadError error={profileError} onRetry={refreshProfile} /> : displayName === null ? <ContentSkeleton /> : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Section title="About you" description={user?.email}>
            <div className="space-y-6"><AvatarEditor /><NameForm /></div>
          </Section>
          <Section title="Password" description="Choose one you do not use anywhere else."><PasswordForm submitLabel="Change password" /></Section>
          <Section title="Display" description="How MotoTrack looks and which units it uses.">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="theme" className="block">Theme</Label>
                <Select value={theme} onValueChange={(value) => setTheme(value as Theme)}>
                  <SelectTrigger id="theme"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="dark">Dark</SelectItem><SelectItem value="system">Match device</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm font-medium leading-none">Currency and units</p>
                <p className="mt-3 text-sm text-muted-foreground">Rupees (₹), kilometres and litres</p>
              </div>
            </div>
          </Section>
          <Section title="Delete account" description={<>Write to <a className="font-medium text-link underline underline-offset-4 hover:no-underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from your account's email address. Your vehicles and all their records are deleted with it.</>} />
        </div>
      )}
    </>
  );
}
