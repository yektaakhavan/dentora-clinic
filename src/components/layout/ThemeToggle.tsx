import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/context";
import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { m } = useI18n();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? m.theme.toLight : m.theme.toDark;

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      data-testid="theme-toggle"
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  );
}
