import type { ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "./Logo";

interface MobileMenuProps {
  title: string;
  /** Shown next to the logo. */
  badge?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

/** The navigation drawer for phones, shared by the app and admin layouts. */
export function MobileMenu({ title, badge, onClose, children }: MobileMenuProps) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="left" className="flex w-[85vw] max-w-xs flex-col p-0" aria-describedby={undefined}>
        <SheetTitle className="sr-only">{title}</SheetTitle>
        <div className="flex h-16 shrink-0 items-center gap-3 border-b px-4"><Logo showTagline={false} />{badge}</div>
        {children}
      </SheetContent>
    </Sheet>
  );
}
