"use client";

import { ArrowUp } from "lucide-react";

/**
 * Lightweight client button for smooth accessible scrolling back to the top,
 * respecting prefers-reduced-motion.
 */
export function BackToTopButton() {
  const handleBackToTop = () => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={handleBackToTop}
      aria-label="Back to top"
      className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-accent/60 bg-accent-soft px-4 py-2 text-sm font-bold text-foreground transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0"
    >
      <ArrowUp
        className="h-4 w-4 text-accent transition-transform duration-200 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
      <span>Back to top</span>
    </button>
  );
}
