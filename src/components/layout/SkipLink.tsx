/** First stop for keyboard users: jumps over the navigation. */
export function SkipLink() {
  return (
    <a href="#main" className="sr-only rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50">
      Skip to content
    </a>
  );
}
