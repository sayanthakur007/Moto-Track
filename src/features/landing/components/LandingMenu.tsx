import { useRef, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { LANDING_SECTIONS, type LandingSectionId } from "../sections";
import { AccountButtons } from "./AccountButtons";

interface LandingMenuProps {
  activeSection: LandingSectionId;
  onClosed: () => void;
}

export function LandingMenu({ activeSection, onClosed }: LandingMenuProps) {
  const [open, setOpen] = useState(true);
  const chosen = useRef<LandingSectionId | null>(null);

  // The open menu locks page scrolling, so move to the chosen section once it has closed.
  const handleClosed = (event: Event) => {
    if (chosen.current) {
      event.preventDefault();
      window.location.assign(`#${chosen.current}`);
    }
    onClosed();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-[85vw] flex-col sm:max-w-sm" aria-describedby={undefined} onCloseAutoFocus={handleClosed}>
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile navigation" className="mt-4 flex flex-col gap-1">
          {LANDING_SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeSection === id ? "location" : undefined}
              onClick={(event) => {
                event.preventDefault();
                chosen.current = id;
                setOpen(false);
              }}
              className={cn(
                "rounded-xl px-3 py-3 text-base font-medium transition-colors",
                activeSection === id ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-2 border-t pt-6">
          <AccountButtons className="w-full" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
