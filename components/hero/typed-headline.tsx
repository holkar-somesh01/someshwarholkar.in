"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Typed from "typed.js";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export interface TypedHeadlineProps {
  strings: readonly string[];
  fallbackText?: string;
  className?: string;
  typeSpeed?: number;
  backSpeed?: number;
  backDelay?: number;
  startDelay?: number;
  cursorChar?: string;
}

/**
 * Reusable SSR-safe Typed.js headline line with zero layout shift.
 * Stacks invisible sizing copies of every string (with cursor char) in the same
 * CSS grid cell so wrapped height stays locked across all breakpoints.
 */
export function TypedHeadline({
  strings,
  fallbackText,
  className = "",
  typeSpeed = 50,
  backSpeed = 25,
  backDelay = 2500,
  startDelay = 500,
  cursorChar = "|",
}: TypedHeadlineProps) {
  const targetRef = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const staticText = fallbackText ?? strings[0] ?? "";

  useEffect(() => {
    const el = targetRef.current;
    if (!el || strings.length === 0) return;

    // Double-check live media query before initializing so reduced-motion never starts Typed.js
    if (prefersReducedMotion || window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      return;
    }

    let destroyed = false;
    let pausedByVisibility = false;
    let delayEndsAt = Date.now() + startDelay + 60;
    let resumeTimer: number | null = null;

    // Guarantee empty target so Typed.js does not unshift existing text onto strings[]
    el.textContent = "";

    const typed = new Typed(el, {
      strings: [...strings],
      typeSpeed,
      backSpeed,
      backDelay,
      startDelay,
      loop: true,
      smartBackspace: true,
      showCursor: true,
      cursorChar,
      shuffle: false,
      contentType: "null",
      onBegin: () => {
        delayEndsAt = Date.now() + startDelay + 60;
      },
      preStringTyped: () => {
        delayEndsAt = 0;
      },
      onStringTyped: () => {
        delayEndsAt = Date.now() + backDelay + 60;
      },
      onLastStringBackspaced: () => {
        delayEndsAt = Date.now() + startDelay + 60;
      },
    });

    const handleVisibilityChange = () => {
      if (destroyed) return;

      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }

      if (document.visibilityState === "hidden") {
        // Avoid calling stop() during startDelay/backDelay where typed.js leaves
        // pending timeouts active, preventing duplicate loops on quick tab switches.
        if (Date.now() > delayEndsAt && !pausedByVisibility) {
          pausedByVisibility = true;
          typed.stop();
        }
      } else if (pausedByVisibility) {
        // Short buffer ensures typed.js records pause.curString/curStrPos on its active tick
        resumeTimer = window.setTimeout(() => {
          resumeTimer = null;
          if (!destroyed && document.visibilityState === "visible" && pausedByVisibility) {
            pausedByVisibility = false;
            typed.start();
          }
        }, 90);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      destroyed = true;
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      typed.destroy();
    };
  }, [backDelay, backSpeed, cursorChar, prefersReducedMotion, startDelay, strings, typeSpeed]);

  return (
    <span className={`grid w-full ${className}`}>
      {/* Static accessible equivalent so screen readers do not announce every typed character */}
      <span className="sr-only">{staticText}</span>

      {/* Invisible sizing layers reserve exact max wrapped height + cursor room at every viewport */}
      {strings.map((text, idx) => (
        <span
          key={`${idx}-${text}`}
          aria-hidden="true"
          className="invisible pointer-events-none col-start-1 row-start-1 select-none"
        >
          {text}
          <span className="ml-[0.02em] font-normal">{cursorChar}</span>
        </span>
      ))}

      {prefersReducedMotion ? (
        <span aria-hidden="true" className="col-start-1 row-start-1 block">
          {staticText}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 block [&_.typed-cursor]:ml-[0.02em] [&_.typed-cursor]:font-normal [&_.typed-cursor]:text-current"
        >
          <span ref={targetRef} />
        </span>
      )}
    </span>
  );
}
