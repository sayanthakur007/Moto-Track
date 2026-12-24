import { Suspense, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useActiveSection } from "@/hooks/useActiveSection";
import { lazyPage } from "@/lib/lazy-page";
import { cn } from "@/lib/utils";
import { LANDING_SECTIONS, LANDING_SECTION_IDS } from "../sections";
import { AccountButtons } from "./AccountButtons";

const LandingMenu = lazyPage(() => import("./LandingMenu"), "LandingMenu");
const preloadMenu = () => void LandingMenu.preload().catch(() => undefined);

export function LandingNavbar() {
  const activeSection = useActiveSection(LANDING_SECTION_IDS);
  const [menuOpen, setMenuOpen] = useState(false);

  // Fetched once the page has settled, so the menu opens without a wait.
  useEffect(() => {
    const timer = window.setTimeout(preloadMenu, 4000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <a href="#home" className="rounded-xl" aria-label="MotoTrack, back to top">
          <Logo showTagline={false} />
        </a>

        <nav aria-label="Main navigation" className="ml-auto hidden h-full items-center lg:flex">
          {LANDING_SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeSection === id ? "location" : undefined}
              className={cn(
                "relative flex h-full items-center px-4 text-sm font-medium transition-colors after:absolute after:inset-x-4 after:-bottom-px after:h-0.5 after:bg-primary after:transition-opacity",
                activeSection === id ? "text-foreground after:opacity-100" : "text-muted-foreground after:opacity-0 hover:text-foreground"
              )}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          <ThemeToggle />
          <div className="hidden items-center gap-2 lg:flex">
            <AccountButtons />
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => LandingMenu.whenReady(() => setMenuOpen(true))} onPointerEnter={preloadMenu} aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menuOpen}>
            <Menu className="h-5 w-5" />
          </Button>
          {menuOpen && <Suspense fallback={null}><LandingMenu activeSection={activeSection} onClosed={() => setMenuOpen(false)} /></Suspense>}
        </div>
      </div>
    </header>
  );
}
