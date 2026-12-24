import type { ReactNode } from "react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

interface PageHeaderProps {
  title: string;
  description: string;
  /** For the browser tab, when it should differ from the heading. */
  tabTitle?: string;
  /** The page's main action, with any others before it. */
  actions?: ReactNode;
}

export function PageHeader({ title, description, tabTitle = title, actions }: PageHeaderProps) {
  useDocumentTitle(`${tabTitle} | MotoTrack`);
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </div>
  );
}
