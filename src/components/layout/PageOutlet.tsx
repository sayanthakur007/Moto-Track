import { Suspense, useLayoutEffect } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { PageSkeleton } from "@/components/shared/PageSkeleton";
import { PageContainer } from "./PageContainer";

/** Renders the current page inside the shared container. The layout around it stays in place while pages change. */
export function PageOutlet() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Start new pages at the top. Without this they kept the last page's scroll position, with their title under the header.
  useLayoutEffect(() => {
    if (navigationType !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, navigationType]);

  return (
    <PageContainer>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </PageContainer>
  );
}
