import { Check, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PrimaryCta } from "./PrimaryCta";
import { Reveal } from "./Reveal";

const FREE_FEATURES = [
  "Motorcycles, scooters and cars in one account",
  "Fuel log with full-tank mileage and CSV export",
  "Service records with parts and invoices",
  "Reminders by date or odometer reading",
  "Expenses, timeline and monthly reports",
];

const PREMIUM_FEATURES = ["PDF history reports", "Garage integrations", "Advanced recommendations"];

export function SubscriptionSection() {
  return (
    <section id="subscription" aria-labelledby="subscription-heading" className="scroll-mt-16">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_2fr] lg:gap-16 lg:px-8 lg:py-28">
        <Reveal>
          <h2 id="subscription-heading" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">Free now, Premium later</h2>
          <p className="mt-4 max-w-[44ch] leading-relaxed text-muted-foreground">Everything MotoTrack does today is in the Free plan. Premium will add to it.</p>
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="h-full">
            <Card className="flex h-full flex-col border-primary p-6 shadow-md sm:p-8">
              <h3 className="text-2xl font-bold">Free</h3>
              <p className="mt-1 text-sm text-muted-foreground">All current features.</p>
              <ul className="mb-8 mt-6 space-y-3 text-sm">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>
              <PrimaryCta className="mt-auto w-full" />
            </Card>
          </Reveal>

          <Reveal delay={80} className="h-full">
            <Card className="flex h-full flex-col border-dashed bg-transparent p-6 shadow-none sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-2xl font-bold">Premium</h3>
                <Badge variant="outline">Coming soon</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Planned additions.</p>
              <ul className="mb-8 mt-6 space-y-3 text-sm">
                {PREMIUM_FEATURES.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button variant="outline" size="lg" className="mt-auto w-full" disabled>Not available yet</Button>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
