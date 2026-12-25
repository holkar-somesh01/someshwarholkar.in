"use client";

import type { BookBookmarkData } from "@/config/about-book.config";

interface BookBookmarksProps {
  bookmarks: readonly BookBookmarkData[];
  activeIndex: number;
  mode: "desktop" | "mobile";
  onSelect: (targetIndex: number) => void;
}

/**
 * Three subtle fabric/paper chapter bookmarks mounted along the right edge
 * of the book. Clicking/tapping opens the book if closed and jumps cleanly
 * to the corresponding chapter.
 */
export function BookBookmarks({
  bookmarks,
  activeIndex,
  mode,
  onSelect,
}: BookBookmarksProps) {
  return (
    <div
      role="tablist"
      aria-label="About book chapters"
      className={
        mode === "desktop"
          ? "absolute -right-[14px] top-8 z-30 flex flex-col gap-3"
          : "absolute -right-[11px] top-6 z-30 flex flex-col gap-2.5"
      }
    >
      {bookmarks.map((bm) => {
        const target =
          mode === "desktop" ? bm.spreadIndex : bm.mobilePageIndex;
        const isActive =
          mode === "desktop"
            ? activeIndex === bm.spreadIndex
            : activeIndex === bm.mobilePageIndex ||
              activeIndex === bm.mobilePageIndex + 1;

        return (
          <button
            key={bm.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={`${bm.label} (${bm.pagesLabel})`}
            onClick={() => onSelect(target)}
            className="group relative flex h-8 w-[18px] cursor-pointer items-center justify-center rounded-r-[4px] border border-l-0 border-black/25 shadow-sm outline-none transition-transform duration-150 ease-out hover:translate-x-1 focus-visible:translate-x-1 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-transparent motion-reduce:transition-none"
            style={{
              backgroundColor: bm.colorHex,
              transform: isActive ? "translateX(3px)" : undefined,
            }}
          >
            <span
              aria-hidden="true"
              className={`h-3 w-[1.5px] rounded-full transition-opacity ${
                isActive ? "bg-white/90 opacity-100" : "bg-white/50 opacity-60"
              }`}
            />

            <span
              role="tooltip"
              className="pointer-events-none invisible absolute right-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-surface/95 px-2.5 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-sm backdrop-blur-[4px] transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 motion-reduce:transition-none"
            >
              {bm.label}
              <span className="ml-1.5 font-mono text-[10px] text-muted">
                {bm.pagesLabel.replace("Pages ", "")}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
