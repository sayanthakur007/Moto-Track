import { Button } from "@/components/ui/button";
import { BikeRide } from "./BikeRide";
import { DashboardPreview } from "./DashboardPreview";
import { PrimaryCta } from "./PrimaryCta";

const HEADLINE = ["Your Bike", "Your Records", "Your Control"];
const ROAD = "M-80 790 C 140 790 140 590 320 530 S 560 420 540 270 S 480 40 580 -90";

/** The gradient panel with the dashed road that sits behind the dashboard. */
function BrandPanel({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`absolute inset-y-0 right-0 overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-secondary dark:to-background ${className}`}>
      <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" stroke="#fff">
        <path d={ROAD} strokeWidth="130" strokeOpacity="0.1" />
        <path d={ROAD} strokeWidth="6" strokeOpacity="0.5" strokeDasharray="38 34" />
      </svg>
    </div>
  );
}

export function HeroSection() {
  return (
    <div className="relative">
      <BrandPanel className="hidden w-[42%] lg:block" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1fr_1.12fr] lg:gap-14 lg:px-8 lg:pt-12 lg:pb-10">
        <div>
          <h1 id="home-heading" className="text-[clamp(2.5rem,11.5vw,4.25rem)] font-extrabold leading-[1.04] tracking-tight lg:text-[clamp(2.75rem,5.1vw,4.25rem)]">
            {HEADLINE.map((line) => (
              <span key={line} className="block">
                {line}<span className="text-primary">.</span>{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-muted-foreground">
            MotoTrack keeps fuel, service, expense and reminder records for your motorcycle, scooter or car in one place, and works out mileage and cost per km from the readings you enter.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <PrimaryCta className="h-12 px-7 text-base" />
            <Button variant="outline" size="lg" className="h-12 px-7 text-base" asChild>
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>
        </div>

        <div className="relative -mx-4 px-4 py-10 sm:-mx-6 sm:px-6 sm:py-14 lg:mx-0 lg:p-0">
          <BrandPanel className="left-0 lg:hidden" />
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <DashboardPreview />
            {/* On desktop the bike tucks under the card's bottom edge. The card has extra
                bottom padding there, so nothing it shows is covered. */}
            <BikeRide className="relative z-10 mt-8 lg:-mt-12" />
          </div>
        </div>
      </div>
    </div>
  );
}
