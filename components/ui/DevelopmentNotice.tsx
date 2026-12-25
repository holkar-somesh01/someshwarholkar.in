"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "sh-portfolio-dev-notice-dismissed";
const DISMISS_EVENT = "sh-portfolio-dev-notice-change";

function subscribe(callback: () => void): () => void {
  window.addEventListener(DISMISS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DISMISS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== "1";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Small, non-blocking, session-dismissible development notice anchored at
 * the bottom-left so it never overlaps hero CTAs, shelf controls, or drawers.
 * Uses useSyncExternalStore to avoid hydration mismatches and layout shifts.
 */
export function DevelopmentNotice() {
  const visible = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in restricted contexts
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  };

  if (!visible) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      aria-label="Website update notice"
      className="fixed bottom-4 left-4 z-30 w-[min(calc(100vw-2rem),310px)] rounded-xl border border-border bg-surface/95 p-3.5 text-foreground shadow-[var(--shadow-soft)] backdrop-blur-md"
    >
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent"
        />

        <div className="min-w-0 flex-1">
          <p className="font-display text-[13px] font-bold leading-snug text-foreground">
            Portfolio updates in progress
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            I&apos;m currently improving this website. Available for project
            enquiries.{" "}
            <Link
              href="/contact"
              className="font-semibold text-accent underline-offset-2 hover:underline"
            >
              Contact
            </Link>
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss update notice"
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-accent-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
