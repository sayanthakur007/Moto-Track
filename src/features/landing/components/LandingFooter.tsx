import { Link } from "react-router-dom";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL } from "@/features/contact/constants";
import { useDashboardPath } from "../useDashboardPath";

const PRODUCT_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Subscription", href: "#subscription" },
];

const COMPANY_LINKS = [
  { label: "About Us", href: "#about" },
  { label: "Contact Us", href: "#contact" },
];

const LINK_CLASS = "text-sm text-muted-foreground transition-colors hover:text-foreground";

function LinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map(({ label, href }) => (
          <li key={label}>
            <a href={href} className={LINK_CLASS}>{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LandingFooter() {
  const dashboardPath = useDashboardPath();
  const accountLinks = dashboardPath
    ? [{ label: "Dashboard", href: dashboardPath }]
    : [
        { label: "Login", href: "/login" },
        { label: "Register", href: "/register" },
      ];
  const year = new Date().getFullYear();

  return (
    <footer>
      {/* Call to action */}
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20">
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">Ready to take control of your bike&apos;s records?</h2>
          <p className="mx-auto mt-4 max-w-xl text-primary-foreground/85">
            Join MotoTrack to log fuel, services and expenses, and see your mileage and cost per km at a glance.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            {/* White on the brand colour, so it stays readable in both themes. */}
            <Button size="lg" className="h-12 bg-white px-7 text-base text-[#14213D] hover:bg-white/90" asChild>
              <Link to={dashboardPath ?? "/register"}>{dashboardPath ? "Go to Dashboard" : "Get Started"}</Link>
            </Button>
            <Button variant="outline" size="lg" className="h-12 border-white/50 bg-transparent px-7 text-base text-white hover:bg-white/10 hover:text-white" asChild>
              <a href="#features">Explore Features</a>
            </Button>
          </div>
        </div>
      </div>

      {/* Columns */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              MotoTrack keeps fuel, service, expense and reminder records for your motorcycle, scooter or car in one place.
            </p>
          </div>
          <LinkColumn title="Product" links={PRODUCT_LINKS} />
          <LinkColumn title="Company" links={COMPANY_LINKS} />
          <nav aria-label="Account">
            <h3 className="text-sm font-semibold">Account</h3>
            <ul className="mt-4 space-y-3">
              {accountLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link to={href} className={LINK_CLASS}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year} MotoTrack. All rights reserved.</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="/privacy.html" className="transition-colors hover:text-foreground">Privacy Policy</a>
            <a href="/terms.html" className="transition-colors hover:text-foreground">Terms</a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="break-all transition-colors hover:text-foreground">{CONTACT_EMAIL}</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
