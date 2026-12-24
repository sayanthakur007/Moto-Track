import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useDashboardPath } from "../useDashboardPath";

/** "Get Started" for visitors, or a way back to the dashboard for people already signed in. */
export function PrimaryCta({ className }: { className?: string }) {
  const dashboardPath = useDashboardPath();
  return (
    <Button size="lg" className={className} asChild>
      <Link to={dashboardPath ?? "/register"}>{dashboardPath ? "Go to Dashboard" : "Get Started"}</Link>
    </Button>
  );
}
