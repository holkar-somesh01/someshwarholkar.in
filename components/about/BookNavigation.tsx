"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface BookNavigationProps {
  /** Committed item index: -1 when closed, 0..totalCount-1 when open. */
  currentIndex: number;
  totalCount: number;
  labelPrefix: string;
  onPrevious: () => void;
  onNext: () => void;
}

export function BookNavigation({
  currentIndex,
  totalCount,
  labelPrefix,
  onPrevious,
  onNext,
}: BookNavigationProps) {
  const isClosed = currentIndex < 0;
  const isFirst = currentIndex <= -1;
  const isLast = currentIndex >= totalCount - 1;
  const currentText = isClosed
    ? "Closed"
    : `${String(currentIndex + 1).padStart(2, "0")} / ${String(totalCount).padStart(2, "0")}`;

  return (
    <div className="flex items-center gap-3">
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={onPrevious}
          disabled={isFirst}
          aria-label={
            currentIndex === 0 ? "Close book" : `Previous ${labelPrefix}`
          }
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface/90 text-foreground transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          aria-label={isClosed ? "Open book" : `Next ${labelPrefix}`}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface/90 text-foreground transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <span
        aria-live="polite"
        className="font-mono text-xs font-medium tracking-[0.12em] text-muted"
      >
        {currentText}
      </span>
    </div>
  );
}
