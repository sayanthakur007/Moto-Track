import { useLayoutEffect } from "react";
import { AboutSection } from "@/features/landing/components/AboutSection";
import { ContactSection } from "@/features/landing/components/ContactSection";
import { FeatureGrid } from "@/features/landing/components/FeatureGrid";
import { HeroSection } from "@/features/landing/components/HeroSection";
import { LandingFooter } from "@/features/landing/components/LandingFooter";
import { LandingNavbar } from "@/features/landing/components/LandingNavbar";
import { SubscriptionSection } from "@/features/landing/components/SubscriptionSection";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function LandingPage() {
  useDocumentTitle("MotoTrack: fuel, service and expense records for your vehicle");
  useLayoutEffect(() => {
    // Shared links such as /#contact: the section does not exist yet when the browser first looks for it.
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    // The next route starts at the top instead of inheriting this page's scroll position.
    return () => window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="bg-background">
      <a href="#main" className="sr-only rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50">Skip to content</a>
      <LandingNavbar />
      <main id="main" className="scroll-mt-16">
        <section id="home" aria-labelledby="home-heading" className="scroll-mt-16">
          <HeroSection />
          <FeatureGrid />
        </section>
        <AboutSection />
        <SubscriptionSection />
        <ContactSection />
      </main>
      <LandingFooter />
    </div>
  );
}
