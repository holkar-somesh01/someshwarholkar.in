"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "somesh_portfolio_reading_prefs_v1";

export type DemoMode = "code" | "workflow";

export interface ReadingPreferences {
  readonly lastBookChapter: number | null;
  readonly lastDemoMode: DemoMode;
  readonly dismissedHints: readonly string[];
}

const DEFAULT_PREFS: ReadingPreferences = {
  lastBookChapter: null,
  lastDemoMode: "code",
  dismissedHints: [],
};

function readStoredPrefs(): ReadingPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return DEFAULT_PREFS;

    const record = parsed as Record<string, unknown>;
    const lastChapter =
      typeof record.lastBookChapter === "number" &&
      Number.isInteger(record.lastBookChapter) &&
      record.lastBookChapter >= 0 &&
      record.lastBookChapter <= 20
        ? record.lastBookChapter
        : null;
    const lastDemoMode: DemoMode =
      record.lastDemoMode === "workflow" ? "workflow" : "code";
    const dismissedHints = Array.isArray(record.dismissedHints)
      ? record.dismissedHints.filter(
          (item): item is string => typeof item === "string"
        )
      : [];

    return {
      lastBookChapter: lastChapter,
      lastDemoMode,
      dismissedHints,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function writeStoredPrefs(next: ReadingPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or privacy-mode failures silently
  }
}

/**
 * Lightweight, SSR-safe localStorage persistence for reading position and optional
 * UI hints. Theme persistence continues to be handled exclusively by `next-themes`.
 * Never auto-opens the book or auto-scrolls the visitor.
 */
export function useReadingPreferences(enabled: boolean) {
  const [prefs, setPrefs] = useState<ReadingPreferences>(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const stored = readStoredPrefs();
    // Schedule post-mount hydration safely without synchronous cascading render warnings
    const id = window.requestAnimationFrame(() => {
      setPrefs(stored);
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, [enabled]);

  const setLastBookChapter = useCallback(
    (chapterIndex: number) => {
      if (!enabled || !Number.isInteger(chapterIndex) || chapterIndex < 0) {
        return;
      }
      setPrefs((prev) => {
        if (prev.lastBookChapter === chapterIndex) return prev;
        const next: ReadingPreferences = {
          ...prev,
          lastBookChapter: chapterIndex,
        };
        writeStoredPrefs(next);
        return next;
      });
    },
    [enabled]
  );

  const setLastDemoMode = useCallback(
    (mode: DemoMode) => {
      if (!enabled) return;
      setPrefs((prev) => {
        if (prev.lastDemoMode === mode) return prev;
        const next: ReadingPreferences = { ...prev, lastDemoMode: mode };
        writeStoredPrefs(next);
        return next;
      });
    },
    [enabled]
  );

  const dismissHint = useCallback(
    (hintId: string) => {
      if (!enabled || !hintId) return;
      setPrefs((prev) => {
        if (prev.dismissedHints.includes(hintId)) return prev;
        const next: ReadingPreferences = {
          ...prev,
          dismissedHints: [...prev.dismissedHints, hintId],
        };
        writeStoredPrefs(next);
        return next;
      });
    },
    [enabled]
  );

  return {
    prefs,
    hydrated,
    setLastBookChapter,
    setLastDemoMode,
    dismissHint,
  };
}
