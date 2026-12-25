"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type BookLifecycleState =
  | "closed"
  | "opening"
  | "open"
  | "turning-forward"
  | "turning-backward"
  | "closing";

const OPEN_CLOSE_FALLBACK_MS = 820;
const TURN_FALLBACK_MS = 780;

interface UseBookStateMachineOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  itemCount: number;
  enabled: boolean;
  initialCommittedIndex?: number;
}

export interface UseBookStateMachineResult {
  committedIndex: number;
  targetIndex: number;
  lifecycle: BookLifecycleState;
  isReducedMotion: boolean;
  isAnimating: boolean;
  goToIndex: (index: number) => void;
  /** Invoked by CSS `onAnimationEnd` on the active cover/sheet element. */
  completeActiveAnimation: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Centralized deterministic book controller.
 * Native scroll determines desired stop (-1 closed, 0..itemCount-1 open).
 * Every threshold crossing triggers ONE complete animation committed by
 * `onAnimationEnd` (with guarded fallback timeout so hidden tabs never hang).
 */
export function useBookStateMachine({
  sectionRef,
  itemCount,
  enabled,
  initialCommittedIndex = -1,
}: UseBookStateMachineOptions): UseBookStateMachineResult {
  const [committedIndex, setCommittedIndex] = useState(initialCommittedIndex);
  const [targetIndex, setTargetIndex] = useState(initialCommittedIndex);
  const [lifecycle, setLifecycle] = useState<BookLifecycleState>(
    initialCommittedIndex < 0 ? "closed" : "open"
  );
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const committedRef = useRef(initialCommittedIndex);
  const targetRef = useRef(initialCommittedIndex);
  const lifecycleRef = useRef<BookLifecycleState>(
    initialCommittedIndex < 0 ? "closed" : "open"
  );
  const pendingDesiredRef = useRef(initialCommittedIndex);
  const animTokenRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const reducedRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = mq.matches;
      setIsReducedMotion(mq.matches);
      if (mq.matches && timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
        animTokenRef.current += 1;
        const finalIdx = clamp(pendingDesiredRef.current, -1, itemCount - 1);
        committedRef.current = finalIdx;
        targetRef.current = finalIdx;
        const nextLife: BookLifecycleState = finalIdx < 0 ? "closed" : "open";
        lifecycleRef.current = nextLife;
        setCommittedIndex(finalIdx);
        setTargetIndex(finalIdx);
        setLifecycle(nextLife);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [itemCount]);

  const startTransitionRef = useRef<(desired: number) => void>(() => {});

  const commitTransition = useCallback((expectedToken: number) => {
    if (!mountedRef.current) return;
    if (expectedToken !== animTokenRef.current) return;
    if (
      lifecycleRef.current === "closed" ||
      lifecycleRef.current === "open"
    ) {
      return;
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const nextCommitted = targetRef.current;
    committedRef.current = nextCommitted;
    const settled: BookLifecycleState = nextCommitted < 0 ? "closed" : "open";
    lifecycleRef.current = settled;
    setCommittedIndex(nextCommitted);
    setTargetIndex(nextCommitted);
    setLifecycle(settled);

    if (pendingDesiredRef.current !== nextCommitted) {
      startTransitionRef.current(pendingDesiredRef.current);
    }
  }, []);

  const completeActiveAnimation = useCallback(() => {
    commitTransition(animTokenRef.current);
  }, [commitTransition]);

  const startTransition = useCallback(
    (desiredRaw: number) => {
      const desired = clamp(desiredRaw, -1, itemCount - 1);
      pendingDesiredRef.current = desired;

      if (!enabled || !mountedRef.current) return;

      const current = committedRef.current;

      if (reducedRef.current) {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        animTokenRef.current += 1;
        committedRef.current = desired;
        targetRef.current = desired;
        const settled: BookLifecycleState = desired < 0 ? "closed" : "open";
        lifecycleRef.current = settled;
        setCommittedIndex(desired);
        setTargetIndex(desired);
        setLifecycle(settled);
        return;
      }

      if (
        lifecycleRef.current !== "closed" &&
        lifecycleRef.current !== "open"
      ) {
        return;
      }

      if (desired === current) return;

      let nextStep: number;
      let nextLife: BookLifecycleState;
      let fallbackMs: number;

      if (current < 0 && desired >= 0) {
        nextStep = 0;
        nextLife = "opening";
        fallbackMs = OPEN_CLOSE_FALLBACK_MS;
      } else if (desired < 0 && current === 0) {
        nextStep = -1;
        nextLife = "closing";
        fallbackMs = OPEN_CLOSE_FALLBACK_MS;
      } else if (desired < 0 && current > 0) {
        nextStep = 0;
        nextLife = "turning-backward";
        fallbackMs = TURN_FALLBACK_MS;
      } else if (desired > current) {
        nextStep = desired - current > 1 ? desired : current + 1;
        nextLife = "turning-forward";
        fallbackMs = TURN_FALLBACK_MS;
      } else {
        nextStep = current - desired > 1 ? desired : current - 1;
        nextLife = "turning-backward";
        fallbackMs = TURN_FALLBACK_MS;
      }

      const token = animTokenRef.current + 1;
      animTokenRef.current = token;
      targetRef.current = nextStep;
      lifecycleRef.current = nextLife;
      setTargetIndex(nextStep);
      setLifecycle(nextLife);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }

      timerRef.current = window.setTimeout(() => {
        commitTransition(token);
      }, fallbackMs);
    },
    [commitTransition, enabled, itemCount]
  );

  useEffect(() => {
    startTransitionRef.current = startTransition;
  }, [startTransition]);

  useEffect(() => {
    if (!enabled) return undefined;

    const section = sectionRef.current;
    if (!section) return undefined;

    let rafId: number | null = null;

    const computeDesiredFromScroll = () => {
      rafId = null;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const scrollable = Math.max(1, rect.height - vh);

      if (rect.top > vh * 0.08) {
        startTransition(-1);
        return;
      }

      if (rect.top <= -scrollable) {
        startTransition(itemCount - 1);
        return;
      }

      const progress = clamp(-rect.top / scrollable, 0, 1);
      if (progress < 0.1) {
        startTransition(-1);
        return;
      }

      const openProgress = (progress - 0.1) / 0.9;
      const desiredItem = Math.min(
        itemCount - 1,
        Math.floor(openProgress * itemCount)
      );
      startTransition(desiredItem);
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(computeDesiredFromScroll);
    };

    computeDesiredFromScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, [enabled, itemCount, sectionRef, startTransition]);

  const goToIndex = useCallback(
    (rawIndex: number) => {
      const clamped = clamp(rawIndex, -1, itemCount - 1);
      const el = sectionRef.current;

      if (!el || !enabled || reducedRef.current) {
        startTransition(clamped);
        return;
      }

      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(0, rect.height - window.innerHeight);
      if (scrollable <= 1) {
        startTransition(clamped);
        return;
      }

      const targetProgress =
        clamped < 0 ? 0.02 : 0.1 + ((clamped + 0.5) / itemCount) * 0.9;
      const sectionTopDoc = window.scrollY + rect.top;

      window.scrollTo({
        top: sectionTopDoc + targetProgress * scrollable,
        behavior: "smooth",
      });
    },
    [enabled, itemCount, sectionRef, startTransition]
  );

  const isAnimating = lifecycle !== "closed" && lifecycle !== "open";

  return {
    committedIndex,
    targetIndex,
    lifecycle,
    isReducedMotion,
    isAnimating,
    goToIndex,
    completeActiveAnimation,
  };
}
