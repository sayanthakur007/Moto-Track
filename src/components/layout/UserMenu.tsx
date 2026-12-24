import { useNavigate } from "react-router-dom";
import { Bike, ChevronDown, LogOut, Settings } from "lucide-react";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeOptions } from "./ThemeMenu";

export function UserMenu() {
  const { user, displayName, hasName, signOut } = useAuth();
  const navigate = useNavigate();

  const logOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger className="flex h-11 min-w-0 items-center gap-2 rounded-full p-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-2">
        <UserAvatar className="h-9 w-9" />
        <span className="sr-only">Account menu for</span>
        <span className="sr-only max-w-40 truncate text-sm font-semibold sm:not-sr-only">{displayName}</span>
        <ChevronDown className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          <span className="block truncate">{displayName}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">{user?.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate("/app/profile")}>
          <Settings className="h-4 w-4" /> {hasName ? "Profile & Settings" : "Add your name"}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate("/app/vehicles")}><Bike className="h-4 w-4" /> My vehicles</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs text-muted-foreground">Theme</DropdownMenuLabel>
        <ThemeOptions />
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={logOut} className="text-destructive"><LogOut className="h-4 w-4" /> Logout</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
