import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Catches a page that fails to load or render. The usual cause is a tab left open while a new version went live. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center p-6 text-center" role="alert">
        <h1 className="text-xl font-bold">This page could not be opened</h1>
        <p className="mt-2 max-w-sm text-muted-foreground">Reloading usually fixes it. Anything you already saved is safe.</p>
        <Button className="mt-5" onClick={() => window.location.reload()}>Reload the page</Button>
      </div>
    );
  }
}
