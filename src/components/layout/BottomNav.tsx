import { Suspense, useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Plus } from "lucide-react";
import { lazyPage } from "@/lib/lazy-page";
import { cn } from "@/lib/utils";
import { BOTTOM_NAV, type NavItem } from "./nav-items";

const QuickAddSheet = lazyPage(() => import("./QuickAddSheet"), "QuickAddSheet");

function Tab({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn("flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", isActive ? "text-link" : "text-muted-foreground")
      }
    >
      <item.icon className="h-5 w-5" aria-hidden="true" />
      {item.label}
    </NavLink>
  );
}

function QuickAdd() {
  const [open, setOpen] = useState(false);
  // Fetched after the page has settled, so it is normally ready before the first tap.
  useEffect(() => {
    const timer = window.setTimeout(() => void QuickAddSheet.preload().catch(() => undefined), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => QuickAddSheet.whenReady(() => setOpen(true))}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Quick add"
        className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <Plus className="h-7 w-7" />
      </button>
      {open && <Suspense fallback={null}><QuickAddSheet open onOpenChange={setOpen} /></Suspense>}
    </>
  );
}

/** Main sections within thumb reach on phones. The menu button in the header still lists everything. */
export function BottomNav() {
  return (
    <nav aria-label="Main sections" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {BOTTOM_NAV.slice(0, 2).map((item) => <li key={item.to}><Tab item={item} /></li>)}
        <li className="flex justify-center"><QuickAdd /></li>
        {BOTTOM_NAV.slice(2).map((item) => <li key={item.to}><Tab item={item} /></li>)}
      </ul>
    </nav>
  );
}
