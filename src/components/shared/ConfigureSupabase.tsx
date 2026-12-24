import { Bike, Settings2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function ConfigureSupabase() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-lg">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Bike className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold">Configure Supabase</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            MotoTrack needs your Supabase project credentials before it can run. Create a <code className="rounded bg-muted px-1">.env</code> file in the project root with:
          </p>
          <div className="mt-5 space-y-3 text-left">
            <div className="rounded-xl border bg-muted/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold"><Settings2 className="h-4 w-4" /> VITE_SUPABASE_URL</p>
              <p className="mt-1 text-xs text-muted-foreground">Your project URL, e.g. https://xyz.supabase.co</p>
            </div>
            <div className="rounded-xl border bg-muted/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold"><Settings2 className="h-4 w-4" /> VITE_SUPABASE_ANON_KEY</p>
              <p className="mt-1 text-xs text-muted-foreground">Your anon public key from Project Settings → API.</p>
            </div>
          </div>
          <p className="mt-5 text-xs text-muted-foreground">See <code className="rounded bg-muted px-1">.env.example</code> and the README for the full database setup.</p>
        </CardContent>
      </Card>
    </div>
  );
}
