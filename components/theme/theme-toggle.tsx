"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => { };
const getSnapshot = () => true;
const getServerSnapshot = () => false;

const THEME_ORDER = ["light", "dark", "system"] as const;
type ThemeOption = (typeof THEME_ORDER)[number];

const THEME_LABELS: Record<ThemeOption, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const currentTheme: ThemeOption =
    mounted && (theme === "light" || theme === "dark" || theme === "system")
      ? theme
      : "system";

  const nextTheme: ThemeOption =
    THEME_ORDER[(THEME_ORDER.indexOf(currentTheme) + 1) % THEME_ORDER.length];

  const handleToggle = () => {
    setTheme(nextTheme);
  };

  const renderIcon = () => {
    if (!mounted) {
      return <span className="h-4 w-4 rounded-full bg-border" aria-hidden="true" />;
    }
    if (currentTheme === "light") {
      return <Sun className="h-4 w-4" aria-hidden="true" />;
    }
    if (currentTheme === "dark") {
      return <Moon className="h-4 w-4" aria-hidden="true" />;
    }
    return <Monitor className="h-4 w-4" aria-hidden="true" />;
  };

  const accessibleLabel = mounted
    ? `Theme: ${THEME_LABELS[currentTheme]}${currentTheme === "system" && resolvedTheme ? ` (${resolvedTheme})` : ""}. Switch to ${THEME_LABELS[nextTheme]}.`
    : "Switch color theme";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={accessibleLabel}
      title={accessibleLabel}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-accent sm:px-3"
    >
      {renderIcon()}
      <span className="hidden sm:inline" suppressHydrationWarning>
        {mounted ? THEME_LABELS[currentTheme] : "Theme"}
      </span>
    </button>
  );
}
