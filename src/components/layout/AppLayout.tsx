import { Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataProvider } from "@/contexts/DataProvider";
import { RecordFormProvider } from "@/contexts/RecordFormContext";
import { VehicleProvider } from "@/contexts/VehicleContext";
import { lazyPage } from "@/lib/lazy-page";
import { cn } from "@/lib/utils";
import { AccountSummary } from "./AccountSummary";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";
import { Logo } from "./Logo";
import { APP_NAV } from "./nav-items";
import { PageOutlet } from "./PageOutlet";
import { SidebarNav } from "./SidebarNav";
import { SkipLink } from "./SkipLink";

const MobileMenu = lazyPage(() => import("./MobileMenu"), "MobileMenu");
const ACCOUNT_LINK = "block border-t p-4 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

function Shell() {
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="flex min-h-dvh bg-background">
      <SkipLink />
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 md:flex print:hidden", collapsed ? "w-[76px]" : "w-64")}>
        <div className={cn("flex h-16 shrink-0 items-center border-b px-4", collapsed ? "justify-center" : "justify-between")}>
          {!collapsed && <Logo showTagline={false} />}
          <Button variant="ghost" size="icon" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
        <SidebarNav items={APP_NAV} label="Sidebar" collapsed={collapsed} />
        <Link to="/app/profile" className={ACCOUNT_LINK}><AccountSummary compact={collapsed} /></Link>
      </aside>

      {menuOpen && (
        <Suspense fallback={null}>
          <MobileMenu title="Menu" onClose={closeMenu}>
            <SidebarNav items={APP_NAV} label="Menu" onNavigate={closeMenu} />
            <Link to="/app/profile" onClick={closeMenu} className={ACCOUNT_LINK}><AccountSummary /></Link>
          </MobileMenu>
        </Suspense>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader onOpenMenu={() => MobileMenu.whenReady(() => setMenuOpen(true))} />
        {/* The bottom padding keeps the last item clear of the navigation bar on phones. */}
        <main id="main" tabIndex={-1} className="flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] outline-none md:pb-0 print:pb-0">
          <PageOutlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

export function AppLayout() {
  return (
    <DataProvider>
      <VehicleProvider>
        <RecordFormProvider>
          <Shell />
        </RecordFormProvider>
      </VehicleProvider>
    </DataProvider>
  );
}
