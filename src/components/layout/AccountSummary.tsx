import type { ReactNode } from "react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

/** Picture, name and email, used at the foot of every sidebar. */
export function AccountSummary({ compact = false, className }: { compact?: boolean; className?: string }): ReactNode {
  const { user, displayName } = useAuth();
  return (
    <span className={cn("flex min-w-0 items-center gap-3 text-left", className)}>
      <UserAvatar className="h-10 w-10" />
      <span className={compact ? "sr-only" : "min-w-0 leading-tight"}>
        {displayName === null ? <Skeleton className="h-4 w-28" /> : <span className="block truncate text-sm font-semibold">{displayName}</span>}
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{user?.email}</span>
      </span>
    </span>
  );
}
