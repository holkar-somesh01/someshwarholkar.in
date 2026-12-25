"use client";

import { useEffect, useMemo, useState } from "react";
import { navigationShelfConfig } from "@/config/navigation-shelf.config";
import { NavigationShelfItem } from "@/components/navigation-shelf/NavigationShelfItem";
import type {
  ShelfAssetAvailability,
  WoodenPanelCalibration,
} from "@/types/navigation-shelf.types";

interface InteractiveShelfProps {
  containerRef: React.RefObject<HTMLElement | null>;
  assetAvailability: ShelfAssetAvailability;
}

interface ProjectedPanelRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly viewportWidth: number;
}

/**
 * Projects the wooden vertical slat wall panel from the 1672x941 source room
 * into hero coordinates matching CSS `background-size: cover;
 * background-position: right bottom` on desktop (>= 1024px).
 */
function projectPanelRect(
  heroWidth: number,
  heroHeight: number,
  cal: WoodenPanelCalibration
): ProjectedPanelRect | null {
  if (heroWidth < 1024 || heroHeight <= 0) return null;

  const scale = Math.max(
    heroWidth / cal.sourceWidth,
    heroHeight / cal.sourceHeight
  );
  const scaledW = cal.sourceWidth * scale;
  const scaledH = cal.sourceHeight * scale;
  // Matches background-position: right bottom
  const offsetX = scaledW - heroWidth;
  const offsetY = scaledH - heroHeight;

  const rawLeft = cal.panelX0 * scale - offsetX;
  const rawRight = cal.panelX1 * scale - offsetX;
  const visibleLeft = Math.max(0, rawLeft);
  const visibleRight = Math.min(heroWidth, rawRight);
  const visibleWidth = visibleRight - visibleLeft;

  const top = cal.panelTopY * scale - offsetY;
  const bottom = cal.panelBottomY * scale - offsetY;
  const height = bottom - top;

  if (
    visibleWidth < cal.minVisibleWidthPx ||
    height < cal.minHeightPx ||
    top < 0 ||
    bottom > heroHeight
  ) {
    return null;
  }

  return {
    left: visibleLeft,
    top,
    width: visibleWidth,
    height,
    viewportWidth: heroWidth,
  };
}

/**
 * Isolated vertical navigation shelf column mounted flush on the right-hand
 * vertical wooden slat board on desktop viewports (>= 1024px).
 */
export function InteractiveShelf({
  containerRef,
  assetAvailability,
}: InteractiveShelfProps) {
  const [panelRect, setPanelRect] = useState<ProjectedPanelRect | null>(null);

  const orderedItems = useMemo(
    () => [...navigationShelfConfig.items].sort((a, b) => a.order - b.order),
    []
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || orderedItems.length === 0) return;

    const updateRect = () => {
      const rect = el.getBoundingClientRect();
      setPanelRect(
        projectPanelRect(rect.width, rect.height, navigationShelfConfig.calibration)
      );
    };

    updateRect();
    const observer = new ResizeObserver(updateRect);
    observer.observe(el);
    window.addEventListener("resize", updateRect);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateRect);
    };
  }, [containerRef, orderedItems.length]);

  const visibleItems = useMemo(() => {
    if (!panelRect) return [];
    return orderedItems.filter(
      (item) =>
        item.minViewportWidth === undefined ||
        panelRect.viewportWidth >= item.minViewportWidth
    );
  }, [orderedItems, panelRect]);

  if (!panelRect || visibleItems.length === 0) return null;

  const totalSlots = visibleItems.length;
  const gapPx = Math.max(6, Math.round(panelRect.height * 0.025));
  const slotHeightPx =
    (panelRect.height - gapPx * (totalSlots - 1)) / totalSlots;

  return (
    <nav
      aria-label="Room navigation shelves"
      className="pointer-events-none absolute z-30 hidden flex-col items-center lg:flex"
      style={{
        left: `${panelRect.left}px`,
        top: `${panelRect.top}px`,
        width: `${panelRect.width}px`,
        height: `${panelRect.height}px`,
        gap: `${gapPx}px`,
      }}
    >
      {visibleItems.map((item) => (
        <NavigationShelfItem
          key={item.id}
          item={item}
          hasAsset={assetAvailability[item.id]}
          slotWidthPx={panelRect.width}
          slotHeightPx={slotHeightPx}
        />
      ))}
    </nav>
  );
}
