import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Bike, Fuel, BellRing, BarChart3 } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const FEATURES = [
  { icon: Fuel, title: "Full-to-full mileage", text: "Accurate km/L with partial fills included." },
  { icon: BellRing, title: "Smart reminders", text: "Never miss insurance, PUC or oil changes." },
  { icon: BarChart3, title: "Spend insights", text: "Fuel, service and expense breakdowns at a glance." },
];

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  useDocumentTitle(`${title} | MotoTrack`);
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <aside aria-label="About MotoTrack" className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-secondary p-10 dark:to-background text-primary-foreground lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-black/20 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 rounded-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur"><Bike className="h-6 w-6" /></div>
            <div className="leading-tight">
              <p className="text-lg font-extrabold">MotoTrack</p>
              <p className="text-xs opacity-90">Your Bike. Your Records. Your Control.</p>
            </div>
          </Link>
          <ThemeToggle />
        </div>
        <div className="relative space-y-6">
          <div>
            <p className="text-4xl font-extrabold leading-tight">Every ride,<br />perfectly tracked.</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed opacity-90">
              Log fuel, services and expenses in seconds. MotoTrack turns your odometer readings into mileage, cost-per-km and reminders you can trust.
            </p>
          </div>
          <div className="space-y-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15"><f.icon className="h-5 w-5" /></div>
                <div>
                  <p className="font-semibold">{f.title}</p>
                  <p className="text-sm opacity-90">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs opacity-90">© {new Date().getFullYear()} MotoTrack. Built for riders who care.</p>
      </aside>

      {/* Form panel */}
      <div className="flex flex-1 flex-col bg-background">
        <header className="flex h-16 items-center justify-between border-b px-4 sm:px-8 lg:hidden">
          <Link to="/" className="rounded-xl"><Logo showTagline={false} /></Link>
          <ThemeToggle />
        </header>
        <main className="flex flex-1 items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
