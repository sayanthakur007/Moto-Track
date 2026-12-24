import { Skeleton } from "@/components/ui/skeleton";

/** The body of a page while its data loads. */
export function ContentSkeleton() {
  return (
    <div className="space-y-4" role="status">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-24" />
      <Skeleton className="h-80" />
    </div>
  );
}

/** A whole page while its code loads. */
export function PageSkeleton() {
  return (
    <>
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-64 max-w-full" />
      </div>
      <ContentSkeleton />
    </>
  );
}

export function FullPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-8 lg:pt-24">
      <PageSkeleton />
    </div>
  );
}
