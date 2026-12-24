import { Suspense, useState } from "react";
import { Laptop, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { lazyPage } from "@/lib/lazy-page";

const ThemeMenu = lazyPage(() => import("./ThemeMenu"), "ThemeMenu");
const ICONS: Record<Theme, typeof Sun> = { light: Sun, dark: Moon, system: Laptop };

export function ThemeToggle() {
  const { theme } = useTheme();
  const [used, setUsed] = useState(false);
  const Icon = ICONS[theme];
  const icon = <Icon className="h-5 w-5" />;

  if (used) {
    const trigger = <Button variant="ghost" size="icon" aria-label="Change theme">{icon}</Button>;
    return <Suspense fallback={trigger}><ThemeMenu trigger={trigger} /></Suspense>;
  }
  const preload = () => void ThemeMenu.preload().catch(() => undefined);
  return (
    <Button variant="ghost" size="icon" aria-label="Change theme" aria-haspopup="menu" onPointerEnter={preload} onFocus={preload} onClick={() => ThemeMenu.whenReady(() => setUsed(true))}>{icon}</Button>
  );
}
