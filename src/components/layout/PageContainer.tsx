import type { ReactNode } from "react";

/**
 * The space around every app and admin page. Both layouts wrap their pages in it,
 * so a new page gets the same margins, and the gap below the header, automatically.
 */
export function PageContainer({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 print:max-w-none print:p-0">{children}</div>;
}
