"use client";

import { useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { ShelfTooltip } from "@/components/navigation-shelf/ShelfTooltip";
import type { NavigationShelfItemConfig } from "@/types/navigation-shelf.types";

interface NavigationShelfItemProps {
  item: NavigationShelfItemConfig;
  hasAsset: boolean;
  slotWidthPx: number;
  slotHeightPx: number;
}

/**
 * Minimal CSS-only empty floating wooden shelf plank mounted flush onto the
 * right-hand vertical wooden slat board, matching the walnut shelf base of the
 * reference mockup and supplied miniature objects.
 */
function EmptyWoodenShelf({ widthPct }: { widthPct: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-end justify-center pb-[1px]"
    >
      <div
        className="relative h-[9px] rounded-[2px] border-t border-[#d8a272]/45 bg-gradient-to-b from-[#9c6538] via-[#764622] to-[#4d2b14] shadow-[0_6px_12px_-1px_rgba(0,0,0,0.58)] dark:border-[#c98f5a]/30 dark:from-[#804d28] dark:via-[#5a3318] dark:to-[#381e0d] dark:shadow-[0_8px_14px_-1px_rgba(0,0,0,0.75)]"
        style={{ width: widthPct }}
      >
        <span className="absolute inset-x-[12%] bottom-0 h-[1.5px] rounded-full bg-[#f5c284]/25 dark:bg-[#f5c284]/18" />
      </div>
    </div>
  );
}

/**
 * Single reusable interactive shelf item rendering either the owner-supplied
 * transparent WebP asset or an empty CSS wooden shelf plank until supplied.
 */
export function NavigationShelfItem({
  item,
  hasAsset,
  slotWidthPx,
  slotHeightPx,
}: NavigationShelfItemProps) {
  const router = useRouter();
  const [imageFailed, setImageFailed] = useState(false);

  const tooltipId = `nav-shelf-tooltip-${item.id}`;
  const widthPct = `${Math.round(Math.min(1, Math.max(0.4, item.widthRatio ?? 0.86)) * 100)}%`;
  const baseScale = item.scale ?? 1;
  const showImage = hasAsset && !imageFailed;

  const slotStyle = {
    width: `${Math.max(44, Math.round(slotWidthPx))}px`,
    height: `${Math.max(44, Math.round(slotHeightPx))}px`,
  };

  // Disabled destinations (sections not created yet) display their shelf asset
  // non-interactively so no dead links are exposed until enabled in config.
  if (!item.enabled) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex items-end justify-center"
        style={slotStyle}
      >
        {showImage ? (
          <span
            className="flex h-full items-end justify-center"
            style={{
              width: widthPct,
              transform: baseScale !== 1 ? `scale(${baseScale})` : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image}
              alt=""
              loading="eager"
              decoding="async"
              draggable={false}
              onError={() => setImageFailed(true)}
              className="h-full w-full select-none object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            />
          </span>
        ) : (
          <EmptyWoodenShelf widthPct={widthPct} />
        )}
      </div>
    );
  }

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    if (item.href.startsWith("#")) {
      event.preventDefault();
      const targetId = item.href.slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const header = document.querySelector("header");
      const headerOffset =
        header && window.getComputedStyle(header).display !== "none"
          ? header.getBoundingClientRect().height
          : 0;

      const targetTop = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY - headerOffset
      );

      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });

      if (window.location.hash !== item.href) {
        window.history.pushState(null, "", item.href);
      }
      return;
    }

    if (item.href.startsWith("/")) {
      event.preventDefault();
      router.push(item.href);
    }
  };

  return (
    <a
      href={item.href}
      onClick={handleClick}
      aria-label={item.label}
      aria-describedby={tooltipId}
      className="group pointer-events-auto relative z-10 flex cursor-pointer items-end justify-center rounded-md outline-none hover:z-50 focus-visible:z-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-transparent"
      style={slotStyle}
    >
      <ShelfTooltip id={tooltipId} label={item.label} />
      {showImage ? (
        <span
          className="flex h-full items-end justify-center"
          style={{
            width: widthPct,
            transform: baseScale !== 1 ? `scale(${baseScale})` : undefined,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image}
            alt={item.alt}
            loading="eager"
            decoding="async"
            draggable={false}
            onError={() => setImageFailed(true)}
            className="h-full w-full select-none object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] transition-transform duration-200 ease-out motion-safe:group-hover:-translate-y-[2.5px] motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-visible:-translate-y-[2.5px] motion-safe:group-focus-visible:scale-[1.04] motion-reduce:transition-none"
          />
        </span>
      ) : (
        <span className="flex h-full w-full items-end justify-center transition-transform duration-200 ease-out motion-safe:group-hover:-translate-y-[2.5px] motion-safe:group-hover:scale-[1.04] motion-safe:group-focus-visible:-translate-y-[2.5px] motion-safe:group-focus-visible:scale-[1.04] motion-reduce:transition-none">
          <EmptyWoodenShelf widthPct={widthPct} />
        </span>
      )}
    </a>
  );
}
