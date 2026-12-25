"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface TurnCssState {
  readonly deg: string;
  readonly z: string;
  readonly shadow: string;
}

export interface UseBookScrollProgressResult {
  activeSpreadIndex: number;
  transitionIndex: number;
  isTurning: boolean;
  isReducedMotion: boolean;
  scrollToSpread: (targetIndex: number) => void;
}

interface UseBookScrollProgressOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  bookStageRef: React.RefObject<HTMLDivElement | null>;
  spreadCount: number;
  enabled: boolean;
}

/**
 * Single source of truth for scroll-driven 3D page turns.
 * Divides [0..1] scroll progress into reading plateaus and turn intervals:
 *   Spread 0 -> Turn 0..1 -> Spread 1 -> Turn 1..2 -> Spread 2
 * Guarantees both left & right pages always stay synchronized with the active spread.
 */
export function useBookScrollProgress({
  sectionRef,
  bookStageRef,
  spreadCount,
  enabled,
}: UseBookScrollProgressOptions): UseBookScrollProgressResult {
  const [activeSpreadIndex, setActiveSpreadIndex] = useState(0);
  const [transitionIndex, setTransitionIndex] = useState(0);
  const [isTurning, setIsTurning] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const isIntersectingRef = useRef(true);
  const rafIdRef = useRef<number | null>(null);
  const lastSpreadRef = useRef(0);
  const lastTransitionRef = useRef(0);
  const lastTurningRef = useRef(false);
  const pendingCssRef = useRef<TurnCssState>({
    deg: "0.00deg",
    z: "2.00px",
    shadow: "0.000",
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setIsReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const writeCssVars = useCallback(
    (vars: TurnCssState) => {
      const stageEl = bookStageRef.current;
      if (!stageEl) return;
      stageEl.style.setProperty("--turn-deg", vars.deg);
      stageEl.style.setProperty("--turn-z", vars.z);
      stageEl.style.setProperty("--turn-shadow", vars.shadow);
    },
    [bookStageRef]
  );

  // Sync CSS vars immediately on DOM commit when transitionIndex flips (prevents 1-frame handoff flash)
  useLayoutEffect(() => {
    writeCssVars(pendingCssRef.current);
  }, [transitionIndex, writeCssVars]);

  const applyProgress = useCallback(
    (progress: number) => {
      const sheetCount = Math.max(0, spreadCount - 1);
      if (sheetCount === 0) return;

      const totalSegments = spreadCount + sheetCount;
      const unit = 1 / totalSegments;

      let nextTransition = spreadCount - 1;
      let nextTurn = 0;

      for (let i = 0; i < sheetCount; i += 1) {
        const turnStart = (2 * i + 1) * unit;
        const turnEnd = (2 * i + 2) * unit;
        if (progress < turnEnd) {
          nextTransition = i;
          if (progress > turnStart) {
            nextTurn = easeInOutCubic(
              (progress - turnStart) / Math.max(0.0001, turnEnd - turnStart)
            );
          } else {
            nextTurn = 0;
          }
          break;
        }
      }

      const nextActiveSpread =
        nextTransition >= spreadCount - 1
          ? spreadCount - 1
          : nextTurn >= 0.5
            ? nextTransition + 1
            : nextTransition;

      const nextTurning = nextTurn > 0.001 && nextTurn < 0.999;

      const cssVars: TurnCssState = {
        deg: `${(-180 * nextTurn).toFixed(2)}deg`,
        z: `${(2 + Math.sin(nextTurn * Math.PI) * 18).toFixed(2)}px`,
        shadow: Math.sin(nextTurn * Math.PI).toFixed(3),
      };
      pendingCssRef.current = cssVars;

      if (nextTransition === lastTransitionRef.current) {
        writeCssVars(cssVars);
      } else {
        lastTransitionRef.current = nextTransition;
        setTransitionIndex(nextTransition);
      }

      if (nextActiveSpread !== lastSpreadRef.current) {
        lastSpreadRef.current = nextActiveSpread;
        setActiveSpreadIndex(nextActiveSpread);
      }

      if (nextTurning !== lastTurningRef.current) {
        lastTurningRef.current = nextTurning;
        setIsTurning(nextTurning);
      }
    },
    [spreadCount, writeCssVars]
  );

  useEffect(() => {
    if (!enabled || isReducedMotion) return undefined;

    const section = sectionRef.current;
    if (!section) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isIntersectingRef.current = entry.isIntersecting;
        }
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(section);

    const measureAndUpdate = () => {
      rafIdRef.current = null;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = clamp01(-rect.top / scrollable);
      applyProgress(progress);
    };

    const scheduleUpdate = () => {
      if (!isIntersectingRef.current) return;
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(measureAndUpdate);
    };

    measureAndUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [applyProgress, enabled, isReducedMotion, sectionRef]);

  const scrollToSpread = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(spreadCount - 1, targetIndex));
      if (isReducedMotion || !enabled) {
        setActiveSpreadIndex(clamped);
        setTransitionIndex(clamped);
        return;
      }

      const el = sectionRef.current;
      if (!el) return;

      const sheetCount = Math.max(0, spreadCount - 1);
      const totalSegments = Math.max(1, spreadCount + sheetCount);
      const targetProgress = clamp01((2 * clamped + 0.5) / totalSegments);

      const rect = el.getBoundingClientRect();
      const sectionTopDoc = window.scrollY + rect.top;
      const scrollable = Math.max(0, rect.height - window.innerHeight);
      const targetY = sectionTopDoc + targetProgress * scrollable;

      window.scrollTo({
        top: targetY,
        behavior: "smooth",
      });
    },
    [enabled, isReducedMotion, sectionRef, spreadCount]
  );

  return {
    activeSpreadIndex,
    transitionIndex,
    isTurning,
    isReducedMotion,
    scrollToSpread,
  };
}
