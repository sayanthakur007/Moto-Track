import type { ReactNode } from "react";
import { Laptop, Moon, Sun } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTheme, type Theme } from "@/contexts/ThemeContext";

export function ThemeOptions() {
  const { theme, setTheme } = useTheme();
  return (
    <DropdownMenuRadioGroup value={theme} onValueChange={(value) => setTheme(value as Theme)}>
      <DropdownMenuRadioItem value="light"><Sun className="h-4 w-4" /> Light</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="dark"><Moon className="h-4 w-4" /> Dark</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="system"><Laptop className="h-4 w-4" /> Match device</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  );
}

/** Opens as soon as it has loaded, because it only loads once somebody asked for it. */
export function ThemeMenu({ trigger }: { trigger: ReactNode }) {
  return (
    <DropdownMenu defaultOpen modal={false}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end"><ThemeOptions /></DropdownMenuContent>
    </DropdownMenu>
  );
}
