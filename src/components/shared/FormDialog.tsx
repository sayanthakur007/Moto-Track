import { useEffect, useState, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface FormDialogProps {
  title: string;
  description: ReactNode;
  /** True once something was typed, so a stray tap outside cannot throw it away. */
  dirty?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Shared frame for every form: full screen on phones, a centred dialog from tablets up. */
export function FormDialog({ title, description, dirty = false, onClose, children }: FormDialogProps) {
  const [content, setContent] = useState<HTMLDivElement | null>(null);

  // Keep the form, and its Save button, inside the part of the screen the on-screen keyboard leaves free.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!content || !viewport) return;
    const fit = () => {
      const pinchZoomed = viewport.scale > 1.01;
      content.style.setProperty("--visible-top", pinchZoomed ? "0px" : `${viewport.offsetTop}px`);
      content.style.setProperty("--visible-height", pinchZoomed ? "100dvh" : `${viewport.height}px`);
      const focused = document.activeElement;
      if (focused instanceof HTMLInputElement && content.contains(focused)) focused.scrollIntoView({ block: "nearest" });
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, [content]);

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          ref={setContent}
          onInteractOutside={(event) => dirty && event.preventDefault()}
          className={cn(
            "fixed inset-x-0 top-[var(--visible-top,0px)] z-50 flex h-[var(--visible-height,100dvh)] flex-col bg-background shadow-xl outline-none",
            "sm:inset-x-auto sm:left-1/2 sm:top-[calc(var(--visible-top,0px)+var(--visible-height,100dvh)/2)] sm:h-auto sm:max-h-[calc(var(--visible-height,100dvh)-2rem)] sm:w-[calc(100%-2rem)] sm:max-w-2xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border"
          )}
        >
          <div className="border-b py-3 pl-4 pr-14 sm:py-4 sm:pl-6">
            <DialogPrimitive.Title className="text-lg font-semibold">{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description className="text-sm text-muted-foreground">{description}</DialogPrimitive.Description>
          </div>
          {children}
          <DialogPrimitive.Close className="absolute right-2 top-2.5 flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-3 sm:top-3.5" aria-label="Close">
            <X className="h-5 w-5" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}

/** Goes on the form element, so its fields can scroll while the footer stays put. */
export const FORM_LAYOUT = "flex min-h-0 flex-1 flex-col";

export function FormBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="no-scrollbar scroll-cue relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:rounded-b-2xl sm:px-6 sm:py-5">
      <div className={cn("grid grid-cols-2 items-start gap-x-3 gap-y-4 sm:gap-x-5", className)}>{children}</div>
    </div>
  );
}

export function FormFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 border-t bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:justify-end sm:rounded-b-2xl sm:px-6 sm:pb-4 sm:pt-4">
      {children}
    </div>
  );
}

export function CancelButton({ onClick }: { onClick: () => void }) {
  return <Button type="button" variant="outline" className="hidden sm:inline-flex" onClick={onClick}>Cancel</Button>;
}

export function SaveButton({ children, saving }: { children: ReactNode; saving: boolean }) {
  return (
    <Button type="submit" className="h-12 flex-1 text-base sm:h-10 sm:flex-none sm:text-sm" disabled={saving}>
      {saving && <Loader2 className="animate-spin" />}
      {saving ? "Saving…" : children}
    </Button>
  );
}

/** Stands in while the lists a form depends on are loading, or explains that they could not be loaded. */
export function FormDialogStatus({ title, error, onRetry, onClose }: { title: string; error: Error | null; onRetry: () => void; onClose: () => void }) {
  return (
    <FormDialog title={title} description={error ? "The form could not be opened." : "Loading…"} onClose={onClose}>
      <div className="grid flex-1 content-start gap-4 p-4 sm:grid-cols-2 sm:p-6">
        {error ? (
          <div className="sm:col-span-2">
            <p className="text-sm text-muted-foreground" role="alert">{error.message}</p>
            <Button className="mt-4" onClick={onRetry}>Try again</Button>
          </div>
        ) : (
          Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-16" />)
        )}
      </div>
    </FormDialog>
  );
}
