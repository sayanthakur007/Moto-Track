import { Suspense, useState } from "react";
import { Menu, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataProvider } from "@/contexts/DataProvider";
import { lazyPage } from "@/lib/lazy-page";
import { AccountSummary } from "./AccountSummary";
import { Logo } from "./Logo";
import { ADMIN_NAV } from "./nav-items";
import { PageOutlet } from "./PageOutlet";
import { SidebarNav } from "./SidebarNav";
import { SkipLink } from "./SkipLink";
import { ThemeToggle } from "./ThemeToggle";

const MobileMenu = lazyPage(() => import("./MobileMenu"), "MobileMenu");
const AdminBadge = () => <Badge variant="destructive"><Shield className="h-3 w-3" aria-hidden="true" /> Admin</Badge>;

export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <DataProvider>
      <div className="flex min-h-dvh bg-background">
        <SkipLink />
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-sidebar md:flex print:hidden">
          <div className="flex h-16 shrink-0 items-center justify-between border-b px-4"><Logo showTagline={false} /><AdminBadge /></div>
          <SidebarNav items={ADMIN_NAV} label="Admin sidebar" />
          <AccountSummary className="border-t p-4" />
        </aside>

        {menuOpen && (
          <Suspense fallback={null}>
            <MobileMenu title="Admin menu" badge={<AdminBadge />} onClose={() => setMenuOpen(false)}>
              <SidebarNav items={ADMIN_NAV} label="Admin menu" onNavigate={() => setMenuOpen(false)} />
              <AccountSummary className="border-t p-4" />
            </MobileMenu>
          </Suspense>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur print:hidden">
            <div className="flex h-16 items-center gap-3 px-2 sm:px-6 lg:px-8">
              <Button variant="ghost" size="icon" className="h-11 w-11 md:hidden" onClick={() => MobileMenu.whenReady(() => setMenuOpen(true))} aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
              <p className="text-sm font-semibold text-muted-foreground">Platform administration</p>
              <div className="ml-auto flex min-w-0 items-center gap-2">
                <ThemeToggle />
                <AccountSummary className="hidden sm:flex" />
              </div>
            </div>
          </header>
          <main id="main" tabIndex={-1} className="flex-1 outline-none"><PageOutlet /></main>
        </div>
      </div>
    </DataProvider>
  );
}
