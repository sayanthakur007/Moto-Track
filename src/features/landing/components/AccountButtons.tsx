import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useDashboardPath } from "../useDashboardPath";

/** Login and Get Started, or the way back in for people who are already signed in. */
export function AccountButtons({ className }: { className?: string }) {
  const dashboardPath = useDashboardPath();
  if (dashboardPath) {
    return (
      <Button className={className} asChild>
        <Link to={dashboardPath}>Go to Dashboard</Link>
      </Button>
    );
  }
  return (
    <>
      <Button variant="outline" className={className} asChild>
        <Link to="/login">Login</Link>
      </Button>
      <Button className={className} asChild>
        <Link to="/register">Get Started</Link>
      </Button>
    </>
  );
}
