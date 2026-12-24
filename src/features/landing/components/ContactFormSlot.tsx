import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useNearViewport } from "@/hooks/useNearViewport";
import { lazyPage } from "@/lib/lazy-page";

const ContactForm = lazyPage(() => import("@/features/contact/components/ContactForm"), "ContactForm");

/** Same rows and heights as the form, so nothing moves when it takes this place. */
function FormSkeleton() {
  return (
    <div className="space-y-5" role="status">
      <span className="sr-only">Loading the contact form</span>
      <div className="grid gap-5 sm:grid-cols-2">
        <Skeleton className="h-[66px] sm:h-[62px]" />
        <Skeleton className="h-[66px] sm:h-[62px]" />
      </div>
      <Skeleton className="h-[186px] sm:h-[168px]" />
      <Skeleton className="h-11 sm:w-36" />
    </div>
  );
}

/** Loads the form and its validation library only when a visitor scrolls towards them. */
export function ContactFormSlot() {
  const { ref, near } = useNearViewport<HTMLDivElement>();
  return (
    <div ref={ref}>
      {near ? <Suspense fallback={<FormSkeleton />}><ContactForm /></Suspense> : <FormSkeleton />}
    </div>
  );
}
