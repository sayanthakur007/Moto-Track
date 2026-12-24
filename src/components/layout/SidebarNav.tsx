import { NavLink, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { preloadPage } from "@/pages/routes";
import type { NavItem } from "./nav-items";

const ROW = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors";

interface SidebarNavProps {
  items: NavItem[];
  label: string;
  /** Icons only, with the names as tooltips. */
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ items, label, collapsed = false, onNavigate }: SidebarNavProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const logOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <nav className="no-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4" aria-label={label}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          title={collapsed ? item.label : undefined}
          onClick={onNavigate}
          onPointerEnter={() => preloadPage(item.to)}
          onFocus={() => preloadPage(item.to)}
          className={({ isActive }) =>
            cn(ROW, collapsed && "justify-center px-2", isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-foreground")
          }
        >
          <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className={collapsed ? "sr-only" : undefined}>{item.label}</span>
        </NavLink>
      ))}
      <Separator className="my-3" />
      <button onClick={logOut} title={collapsed ? "Logout" : undefined} className={cn(ROW, "text-muted-foreground hover:bg-destructive/10 hover:text-destructive", collapsed && "justify-center px-2")}>
        <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className={collapsed ? "sr-only" : undefined}>Logout</span>
      </button>
    </nav>
  );
}
