import { Bike } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  compact?: boolean;
  /** Set to false where the tagline is already on screen, such as the landing page hero. */
  showTagline?: boolean;
  className?: string;
}

export function Logo({ compact = false, showTagline = true, className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Bike className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-base font-extrabold tracking-tight">MotoTrack</p>
          {showTagline && (
            <p className="hidden text-[10px] font-medium text-muted-foreground sm:block">Your Bike. Your Records. Your Control.</p>
          )}
        </div>
      )}
    </div>
  );
}
