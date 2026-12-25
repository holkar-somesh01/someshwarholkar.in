"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribe = () => () => { };
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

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

interface RoomLightSwitchProps {
  containerRef: React.RefObject<HTMLElement | null>;
  config?: RoomLightSwitchConfig;
}

/**
 * Physical wall-mounted matte rocker light switch synchronized directly with
 * the existing `next-themes` provider (zero independent theme state).
 * Uses a single 2:1 RGBA sprite sheet with instant frame switching (no slide).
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

  if (!config.enabled || !placement) return null;

  const isLightsOn = mounted ? resolvedTheme === "light" : false;
  const tooltipText = isLightsOn
    ? "Light Mode"
    : "Dark Mode ";
  const tooltipId = "room-light-switch-tooltip";

  const handleToggle = () => {
    const activeTheme = resolvedTheme === "dark" ? "dark" : "light";
    setTheme(activeTheme === "dark" ? "light" : "dark");
  };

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
      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none invisible absolute right-[calc(100%+8px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-surface/95 px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm backdrop-blur-[4px] transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {tooltipText}
      </span>

      {/* Single square sprite viewport: instant frame swap (never animates background-position) */}
      <span
        aria-hidden="true"
        className="block h-full w-full aspect-square bg-no-repeat drop-shadow-[0_6px_12px_rgba(0,0,0,0.42)] transition-transform duration-100 ease-out active:scale-[0.95] motion-safe:group-hover:scale-[1.03] motion-reduce:transition-none"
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
