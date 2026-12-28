"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEMO_TIMING } from "@/config/services-demo.config";
import type { ServiceId } from "@/config/services.config";

interface UseDeviceDemoControllerOptions {
  readonly serviceId: ServiceId;
  readonly stepCount: number;
  readonly containerRef: React.RefObject<HTMLElement | null>;
  readonly isPausedExternally?: boolean;
}

export interface DeviceDemoController {
  readonly stepIndex: number;
  readonly isPlaying: boolean;
  readonly isPausedByUser: boolean;
  readonly isReducedMotion: boolean;
  readonly goToStep: (index: number) => void;
  readonly togglePlayPause: () => void;
  readonly restart: () => void;
}

/**
 * Single reusable animation controller synchronizing both monitor and
 * smartphone demonstration screens. Automatically pauses when offscreen,
 * tab is hidden, proposal book is open, or reduced motion is enabled.
 */
export function useDeviceDemoController({
  serviceId,
  stepCount,
  containerRef,
  isPausedExternally = false,
}: UseDeviceDemoControllerOptions): DeviceDemoController {
  const [stepIndex, setStepIndex] = useState(0);
  const [prevServiceId, setPrevServiceId] = useState<ServiceId>(serviceId);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Reset step cleanly when service changes
  if (prevServiceId !== serviceId) {
    setPrevServiceId(serviceId);
    setStepIndex(0);
  }

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setIsReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Pause when Services section is outside viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef]);

  const isPlaying =
    isVisible &&
    isTabVisible &&
    !isPausedExternally &&
    !isReducedMotion &&
    !isPausedByUser &&
    stepCount > 1;

  // Single controlled timeout loop advancing synchronized step index
  useEffect(() => {
    clearTimer();
    if (!isPlaying) return undefined;

    const isLastStep = stepIndex >= stepCount - 1;
    const delay = isLastStep
      ? DEMO_TIMING.replayDelayMs
      : DEMO_TIMING.stepDurationMs;

    timerRef.current = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % stepCount);
    }, delay);

    return clearTimer;
  }, [clearTimer, isPlaying, serviceId, stepCount, stepIndex]);

  // Clean up on unmount
  useEffect(() => clearTimer, [clearTimer]);

  const goToStep = useCallback(
    (index: number) => {
      clearTimer();
      setStepIndex(Math.max(0, Math.min(stepCount - 1, index)));
    },
    [clearTimer, stepCount]
  );

  const togglePlayPause = useCallback(() => {
    setIsPausedByUser((prev) => !prev);
  }, []);

  const restart = useCallback(() => {
    clearTimer();
    setStepIndex(0);
    setIsPausedByUser(false);
  }, [clearTimer]);

  return {
    stepIndex,
    isPlaying,
    isPausedByUser,
    isReducedMotion,
    goToStep,
    togglePlayPause,
    restart,
  };
}
