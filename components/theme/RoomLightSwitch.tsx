"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const DISCOVERY_STORAGE_KEY = "sh-theme-discovery-seen";
const DISCOVERY_DELAY_MS = 2000;
const DISCOVERY_DURATION_MS = 5000;

export interface RoomLightSwitchConfig {
  readonly imageWebp: string;
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  /** Center X/Y and square size in 1672x941 background source pixels. */
  readonly centerX: number;
  readonly centerY: number;
  readonly sizePx: number;
  readonly enabled: boolean;
  readonly minViewportWidth: number;
}

export const DEFAULT_ROOM_SWITCH_CONFIG: RoomLightSwitchConfig = {
  imageWebp: "/images/theme-switch/room-light-switch-vertical.webp",
  sourceWidth: 1672,
  sourceHeight: 941,
  centerX: 1452,
  centerY: 322,
  sizePx: 56,
  enabled: true,
  minViewportWidth: 1024,
};

interface SwitchPlacement {
  readonly left: number;
  readonly top: number;
  readonly size: number;
}

/**
 * Projects the wall switch coordinates from the 1672x941 room background into
 * hero coordinates matching desktop `background-size: cover; background-position: right bottom`.
 */
function projectSwitchPlacement(
  heroWidth: number,
  heroHeight: number,
  cfg: RoomLightSwitchConfig
): SwitchPlacement | null {
  if (heroWidth < cfg.minViewportWidth || heroHeight <= 0) return null;

  const scale = Math.max(
    heroWidth / cfg.sourceWidth,
    heroHeight / cfg.sourceHeight
  );
  const scaledW = cfg.sourceWidth * scale;
  const scaledH = cfg.sourceHeight * scale;
  const offsetX = scaledW - heroWidth;
  const offsetY = scaledH - heroHeight;

  const size = Math.max(44, Math.round(cfg.sizePx * scale));
  const left = Math.round(cfg.centerX * scale - offsetX - size / 2);
  const top = Math.round(cfg.centerY * scale - offsetY - size / 2);

  if (left < 0 || left + size > heroWidth || top < 0 || top + size > heroHeight) {
    return null;
  }

  return { left, top, size };
}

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
    // ignore storage errors in private browsing
  }
}

interface RoomLightSwitchProps {
  containerRef: React.RefObject<HTMLElement | null>;
  config?: RoomLightSwitchConfig;
}

/**
 * Physical wall-mounted matte rocker light switch synchronized directly with
 * the existing `next-themes` provider. Displays a one-time anchored discovery
 * tooltip (2s delay, 5s auto-dismiss) plus a limited 3-pulse purple glow.
 */
export function RoomLightSwitch({
  containerRef,
  config = DEFAULT_ROOM_SWITCH_CONFIG,
}: RoomLightSwitchProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const [placement, setPlacement] = useState<SwitchPlacement | null>(null);
  const [showDiscovery, setShowDiscovery] = useState(false);

  const delayTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !config.enabled) return;

    const updatePlacement = () => {
      const rect = el.getBoundingClientRect();
      setPlacement(projectSwitchPlacement(rect.width, rect.height, config));
    };

    updatePlacement();
    const observer = new ResizeObserver(updatePlacement);
    observer.observe(el);
    window.addEventListener("resize", updatePlacement);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePlacement);
    };
  }, [config, containerRef]);

  // One-time automatic discovery tooltip on desktop (2s delay, 5s duration)
  useEffect(() => {
    if (!mounted || !placement || hasSeenDiscovery()) return undefined;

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
  }, [mounted, placement]);

  if (!config.enabled || !placement) return null;

  const isLightsOn = mounted ? resolvedTheme === "light" : false;
  const tooltipId = "room-light-switch-tooltip";

  const handleToggle = () => {
    if (delayTimerRef.current !== null) window.clearTimeout(delayTimerRef.current);
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    setShowDiscovery(false);
    markDiscoverySeen();

    const activeTheme = resolvedTheme === "dark" ? "dark" : "light";
    setTheme(activeTheme === "dark" ? "light" : "dark");
  };

  const title = isLightsOn ? "Turn off the lights" : "Turn on the lights";
  const subtitle = isLightsOn ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button
      type="button"
      role="switch"
      aria-label="Room lights"
      aria-checked={mounted ? isLightsOn : false}
      aria-describedby={tooltipId}
      onClick={handleToggle}
      className="group pointer-events-auto absolute z-30 hidden cursor-pointer items-center justify-center rounded-md bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent lg:flex"
      style={{
        left: `${placement.left}px`,
        top: `${placement.top}px`,
        width: `${placement.size}px`,
        height: `${placement.size}px`,
      }}
    >
      {/* Subtle purple glow + limited 3-pulse discovery ring (never infinite) */}
      {showDiscovery && (
        <span
          aria-hidden="true"
          className="switch-discovery-pulse pointer-events-none absolute -inset-2.5 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.52)_0%,rgba(124,58,237,0.16)_58%,transparent_80%)]"
        />
      )}

      {/* Anchored studio discovery tooltip (auto-shows once, also on hover/focus) */}
      <span
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute right-[calc(100%+14px)] top-1/2 z-50 flex w-max -translate-y-1/2 items-center gap-2.5 rounded-xl border px-3 py-2 text-left shadow-lg transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
          showDiscovery
            ? "visible translate-x-0 opacity-100"
            : "invisible translate-x-1 opacity-0 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:visible group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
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
            {title}
          </span>
          <span
            className={`mt-0.5 block text-[11px] font-medium leading-tight ${
              isLightsOn ? "text-[#51483b]" : "text-slate-300"
            }`}
          >
            {subtitle}
          </span>
        </span>

        {/* Tooltip arrow pointing rightward toward physical switchboard */}
        <span
          aria-hidden="true"
          className={`absolute -right-[6px] top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-r border-t ${
            isLightsOn
              ? "border-[#b88f5a]/45 bg-[#faf4e8]"
              : "border-violet-400/40 bg-[#12172a]"
          }`}
        />
      </span>

      {/* Single square sprite viewport: instant frame swap (never animates background-position) */}
      <span
        aria-hidden="true"
        className="relative z-10 block h-full w-full aspect-square bg-no-repeat drop-shadow-[0_6px_12px_rgba(0,0,0,0.42)] transition-transform duration-100 ease-out active:scale-[0.95] motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none"
        style={{
          backgroundImage: `url("${config.imageWebp}")`,
          backgroundSize: "200% 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: isLightsOn ? "left center" : "right center",
        }}
      />
    </button>
  );
}
