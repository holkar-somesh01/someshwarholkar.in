"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getProjectsForService,
  type ProjectBlueprintConfig,
} from "@/config/project-blueprint.config";
import type { ServiceId } from "@/config/services.config";

export type StudioPhase =
  | "IDLE"
  | "BLUEPRINT"
  | "WIREFRAME"
  | "UI_PREVIEW"
  | "TECH_STACK"
  | "AUTO_SCROLL"
  | "MANUAL_INTERACTION"
  | "PAUSED"
  | "TRANSITION"
  | "NEXT_PROJECT";

export type StudioViewMode = "blueprint" | "wireframe" | "ui" | "stack";

interface UseBlueprintStudioOptions {
  readonly serviceId: ServiceId;
  readonly containerRef: React.RefObject<HTMLElement | null>;
  readonly scrollRef: React.RefObject<HTMLDivElement | null>;
  readonly isPausedExternally?: boolean;
}

export interface BlueprintStudioState {
  readonly projects: readonly ProjectBlueprintConfig[];
  readonly activeProject: ProjectBlueprintConfig;
  readonly projectIndex: number;
  readonly phase: StudioPhase;
  readonly viewMode: StudioViewMode;
  readonly scrollProgress: number; // 0..1 normalized
  readonly isPlaying: boolean;
  readonly isPausedByUser: boolean;
  readonly isReducedMotion: boolean;
  readonly nextProject: () => void;
  readonly prevProject: () => void;
  readonly setViewMode: (mode: StudioViewMode) => void;
  readonly toggleBlueprintPreview: () => void;
  readonly togglePlayPause: () => void;
  readonly notifyManualScroll: (progress: number) => void;
}

/**
 * Single controlled state machine driving the Interactive Project Blueprint
 * Studio across both the desktop monitor and synchronized smartphone.
 */
export function useBlueprintStudioController({
  serviceId,
  containerRef,
  scrollRef,
  isPausedExternally = false,
}: UseBlueprintStudioOptions): BlueprintStudioState {
  const projects = getProjectsForService(serviceId);
  const [prevServiceId, setPrevServiceId] = useState<ServiceId>(serviceId);
  const [projectIndex, setProjectIndex] = useState(0);
  const [phase, setPhase] = useState<StudioPhase>("BLUEPRINT");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);

  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const resumeTimerRef = useRef<number | null>(null);

  const clearAll = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  // Reset safely when service category changes (React 19 Compiler-safe)
  if (prevServiceId !== serviceId) {
    setPrevServiceId(serviceId);
    setProjectIndex(0);
    setPhase("BLUEPRINT");
    setScrollProgress(0);
  }

  const activeProject = projects[projectIndex % projects.length] ?? projects[0];

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setIsReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause when browser tab is hidden
  useEffect(() => {
    const handleVisibility = () => setIsTabVisible(!document.hidden);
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
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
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
    phase !== "MANUAL_INTERACTION" &&
    phase !== "PAUSED";

  // Main phase progression state machine
  useEffect(() => {
    clearAll();
    if (!isPlaying) return undefined;

    const { timing } = activeProject;

    if (phase === "BLUEPRINT") {
      timerRef.current = window.setTimeout(() => {
        setPhase("WIREFRAME");
      }, timing.blueprintMs);
    } else if (phase === "WIREFRAME") {
      timerRef.current = window.setTimeout(() => {
        setScrollProgress(0);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        setPhase("UI_PREVIEW");
      }, timing.wireframeMs);
    } else if (phase === "UI_PREVIEW") {
      timerRef.current = window.setTimeout(() => {
        setPhase("AUTO_SCROLL");
      }, timing.uiIntroMs);
    } else if (phase === "AUTO_SCROLL") {
      const el = scrollRef.current;
      const maxScroll = el ? Math.max(0, el.scrollHeight - el.clientHeight) : 0;

      if (maxScroll <= 4) {
        timerRef.current = window.setTimeout(() => {
          setProjectIndex((prev) => (prev + 1) % projects.length);
          setScrollProgress(0);
          setPhase("BLUEPRINT");
        }, timing.endHoldMs + 1600);
      } else {
        const startTime = performance.now();
        const startTop = el ? el.scrollTop : 0;
        const duration = Math.max(
          2000,
          timing.scrollDurationMs * (1 - startTop / maxScroll)
        );

        const tick = (now: number) => {
          const t = Math.min(1, (now - startTime) / duration);
          // Smooth easeInOutSine
          const eased = -(Math.cos(Math.PI * t) - 1) / 2;
          const nextTop = startTop + (maxScroll - startTop) * eased;

          if (scrollRef.current) {
            scrollRef.current.scrollTop = nextTop;
          }
          setScrollProgress(maxScroll > 0 ? nextTop / maxScroll : 0);

          if (t < 1) {
            rafRef.current = window.requestAnimationFrame(tick);
          } else {
            timerRef.current = window.setTimeout(() => {
              setProjectIndex((prev) => (prev + 1) % projects.length);
              setScrollProgress(0);
              setPhase("BLUEPRINT");
            }, timing.endHoldMs);
          }
        };

        rafRef.current = window.requestAnimationFrame(tick);
      }
    }

    return clearAll;
  }, [activeProject, clearAll, isPlaying, phase, projects.length, scrollRef]);

  // Cleanup on unmount
  useEffect(() => clearAll, [clearAll]);

  const nextProject = useCallback(() => {
    clearAll();
    setProjectIndex((prev) => (prev + 1) % projects.length);
    setScrollProgress(0);
    setPhase("BLUEPRINT");
  }, [clearAll, projects.length]);

  const prevProject = useCallback(() => {
    clearAll();
    setProjectIndex((prev) => (prev - 1 + projects.length) % projects.length);
    setScrollProgress(0);
    setPhase("BLUEPRINT");
  }, [clearAll, projects.length]);

  const setViewMode = useCallback(
    (mode: StudioViewMode) => {
      clearAll();
      if (mode === "blueprint") setPhase("BLUEPRINT");
      else if (mode === "wireframe") setPhase("WIREFRAME");
      else if (mode === "stack") setPhase("TECH_STACK");
      else {
        setScrollProgress(0);
        setPhase("UI_PREVIEW");
      }
    },
    [clearAll]
  );

  const toggleBlueprintPreview = useCallback(() => {
    clearAll();
    setPhase((prev) => {
      if (prev === "BLUEPRINT") {
        setScrollProgress(0);
        return "UI_PREVIEW";
      }
      return "BLUEPRINT";
    });
  }, [clearAll]);

  const togglePlayPause = useCallback(() => {
    setIsPausedByUser((prev) => {
      if (prev && phase === "MANUAL_INTERACTION") {
        setPhase("UI_PREVIEW");
      }
      return !prev;
    });
  }, [phase]);

  const notifyManualScroll = useCallback(
    (progress: number) => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setScrollProgress(Math.max(0, Math.min(1, progress)));
      setPhase("MANUAL_INTERACTION");

      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
      resumeTimerRef.current = window.setTimeout(() => {
        setPhase("AUTO_SCROLL");
      }, activeProject.timing.manualResumeMs);
    },
    [activeProject.timing.manualResumeMs]
  );

  const viewMode: StudioViewMode =
    phase === "BLUEPRINT"
      ? "blueprint"
      : phase === "WIREFRAME"
      ? "wireframe"
      : phase === "TECH_STACK"
      ? "stack"
      : "ui";

  return {
    projects,
    activeProject,
    projectIndex,
    phase,
    viewMode,
    scrollProgress,
    isPlaying,
    isPausedByUser,
    isReducedMotion,
    nextProject,
    prevProject,
    setViewMode,
    toggleBlueprintPreview,
    togglePlayPause,
    notifyManualScroll,
  };
}
