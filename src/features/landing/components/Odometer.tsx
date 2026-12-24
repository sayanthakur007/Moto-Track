import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Mechanical odometer. As on a real instrument, the last coloured digit is tenths of a
 * kilometre. The reels roll up from zero once on load (see index.css), and simply show
 * the reading for visitors who prefer reduced motion.
 */
export function Odometer({ km }: { km: number }) {
  const reels = Math.round(km * 10).toString().padStart(6, "0").split("").map(Number);

  return (
    <div className="flex gap-1">
      {reels.map((digit, index) => {
        const isTenths = index === reels.length - 1;
        return (
          <span
            key={index}
            className={cn(
              "h-10 w-7 overflow-hidden rounded-md text-xl font-bold tabular-nums sm:w-8",
              isTenths
                ? "bg-primary text-primary-foreground"
                : "bg-foreground text-background dark:bg-background dark:text-foreground"
            )}
          >
            <span
              className="odometer-reel flex flex-col"
              style={{ transform: `translateY(-${digit * 10}%)`, "--reel-delay": `${150 + index * 70}ms` } as CSSProperties}
            >
              {DIGITS.map((n) => (
                <span key={n} className="flex h-10 items-center justify-center">{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
}
