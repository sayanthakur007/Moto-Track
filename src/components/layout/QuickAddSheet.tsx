import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useRecordForm, type RecordFormRequest } from "@/contexts/RecordFormContext";
import { QUICK_ADD } from "./nav-items";

export function QuickAddSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const openForm = useRecordForm();
  const choose = (kind: RecordFormRequest["kind"]) => {
    onOpenChange(false);
    openForm({ kind });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="no-scrollbar max-h-[90dvh] rounded-t-2xl px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-5">
        <SheetHeader className="space-y-0 px-2">
          <SheetTitle>Quick add</SheetTitle>
          <SheetDescription>What would you like to record?</SheetDescription>
        </SheetHeader>
        <ul className="mt-3 grid gap-1">
          {QUICK_ADD.map(({ kind, label, hint, icon: Icon }) => (
            <li key={kind}>
              <button onClick={() => choose(kind)} className="flex w-full items-center gap-4 rounded-xl p-2 text-left transition-colors hover:bg-accent">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span>
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-sm text-muted-foreground">{hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}

