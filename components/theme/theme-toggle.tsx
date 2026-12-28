"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

const THEME_ORDER = ["light", "dark", "system"] as const;
type ThemeOption = (typeof THEME_ORDER)[number];

const THEME_LABELS: Record<ThemeOption, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

const DISCOVERY_STORAGE_KEY = "sh-theme-discovery-seen";
const DISCOVERY_DELAY_MS = 2000;
const DISCOVERY_DURATION_MS = 5000;

function hasSeenDiscovery(): boolean {
  try {
    return window.localStorage.getItem(DISCOVERY_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markDiscoverySeen(): void {
  try {
    window.localStorage.setItem(DISCOVERY_STORAGE_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [showDiscovery, setShowDiscovery] = useState(false);

  const delayTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const currentTheme: ThemeOption =
    mounted && (theme === "light" || theme === "dark" || theme === "system")
      ? theme
      : "system";

  const nextTheme: ThemeOption =
    THEME_ORDER[(THEME_ORDER.indexOf(currentTheme) + 1) % THEME_ORDER.length];

  const isLightsOn = mounted ? resolvedTheme === "light" : false;

  // One-time automatic discovery tooltip anchored on mobile/tablet (< 1024px)
  useEffect(() => {
    if (!mounted || hasSeenDiscovery()) return undefined;
    if (window.innerWidth >= 1024) return undefined;

    delayTimerRef.current = window.setTimeout(() => {
      setShowDiscovery(true);
      markDiscoverySeen();
      hideTimerRef.current = window.setTimeout(() => {
        setShowDiscovery(false);
      }, DISCOVERY_DURATION_MS);
    }, DISCOVERY_DELAY_MS);

    return () => {
      if (delayTimerRef.current !== null) window.clearTimeout(delayTimerRef.current);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    };
  }, [mounted]);

  const handleToggle = () => {
    if (delayTimerRef.current !== null) window.clearTimeout(delayTimerRef.current);
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    setShowDiscovery(false);
    markDiscoverySeen();
    setTheme(nextTheme);
  };

  const renderIcon = () => {
    if (!mounted) {
      return (
        <span className="h-4 w-4 rounded-full bg-border" aria-hidden="true" />
      );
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
    ? `Theme: ${THEME_LABELS[currentTheme]}${
        currentTheme === "system" && resolvedTheme ? ` (${resolvedTheme})` : ""
      }. Switch to ${THEME_LABELS[nextTheme]}.`
    : "Switch color theme";

  const tipTitle = isLightsOn ? "Turn off the lights" : "Turn on the lights";
  const tipSubtitle = isLightsOn
    ? "Switch to dark mode"
    : "Switch to light mode";

  return (
    <div className="group relative inline-flex">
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

      {/* Mobile/Tablet anchored discovery tooltip (auto-shows once below 1024px) */}
      <span
        role="tooltip"
        className={`pointer-events-none absolute right-0 top-[calc(100%+10px)] z-50 flex w-max max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl border px-3 py-2 text-left shadow-lg transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none lg:hidden ${
          showDiscovery
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100"
        } ${
          isLightsOn
            ? "border-[#b88f5a]/45 bg-[#faf4e8]/95 text-[#10132f] shadow-[0_12px_26px_-10px_rgba(68,48,22,0.28)]"
            : "border-violet-400/40 bg-[#12172a]/95 text-white shadow-[0_12px_26px_-10px_rgba(0,0,0,0.68)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            isLightsOn
              ? "bg-indigo-500/12 text-indigo-700"
              : "bg-amber-400/18 text-amber-300"
          }`}
        >
          {isLightsOn ? (
            <Moon className="h-3.5 w-3.5" strokeWidth={2.2} />
          ) : (
            <Sun className="h-3.5 w-3.5" strokeWidth={2.2} />
          )}
        </span>

        <span>
          <span className="block font-display text-[12.5px] font-bold leading-tight">
            {tipTitle}
          </span>
          <span
            className={`mt-0.5 block text-[11px] font-medium leading-tight ${
              isLightsOn ? "text-[#51483b]" : "text-slate-300"
            }`}
          >
            {tipSubtitle}
          </span>
        </span>

        {/* Arrow pointing upward toward the navbar theme button */}
        <span
          aria-hidden="true"
          className={`absolute -top-[6px] right-3 h-3 w-3 rotate-45 border-l border-t ${
            isLightsOn
              ? "border-[#b88f5a]/45 bg-[#faf4e8]"
              : "border-violet-400/40 bg-[#12172a]"
          }`}
        />
      </span>
    </div>
  );
}
