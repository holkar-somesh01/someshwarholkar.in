"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  codingCheckpoints,
  FULL_CSS_SOURCE,
  FULL_HTML_SOURCE,
  INITIAL_PREVIEW_SNAPSHOT,
} from "@/data/coding-demo";
import type { CodeLanguage, CodingPhase } from "@/types/coding.types";

interface CodingAnimationState {
  phase: CodingPhase;
  checkpointIndex: number;
  charIndex: number;
  typedHtml: string;
  typedCss: string;
  previewHtml: string;
  previewCss: string;
  activeLanguage: CodeLanguage;
  activeFileLabel: string;
  statusMessage: string;
  progress: number;
  isReducedMotion: boolean;
}

export interface UseCodingAnimationResult extends CodingAnimationState {
  pause: () => void;
  resume: () => void;
  togglePause: () => void;
  replay: () => void;
  activeCode: string;
}

const TOTAL_CHARS = codingCheckpoints.reduce(
  (sum, cp) => sum + cp.codeChunk.length,
  0
);

function getCompletedState(isReducedMotion: boolean): CodingAnimationState {
  const last = codingCheckpoints[codingCheckpoints.length - 1];
  return {
    phase: "complete",
    checkpointIndex: codingCheckpoints.length - 1,
    charIndex: last.codeChunk.length,
    typedHtml: FULL_HTML_SOURCE,
    typedCss: FULL_CSS_SOURCE,
    previewHtml: last.previewHtml,
    previewCss: last.previewCss,
    activeLanguage: last.language,
    activeFileLabel: last.label,
    statusMessage: "Demo complete — preview matches source code",
    progress: 100,
    isReducedMotion,
  };
}

function getIdleState(isReducedMotion: boolean): CodingAnimationState {
  return {
    phase: "idle",
    checkpointIndex: 0,
    charIndex: 0,
    typedHtml: "",
    typedCss: "",
    previewHtml: INITIAL_PREVIEW_SNAPSHOT.html,
    previewCss: INITIAL_PREVIEW_SNAPSHOT.css,
    activeLanguage: codingCheckpoints[0].language,
    activeFileLabel: codingCheckpoints[0].label,
    statusMessage: "Ready to build live demo",
    progress: 0,
    isReducedMotion,
  };
}

function getTypingDelayMs(char: string, index: number): number {
  if (char === "\n") return 28;
  if (char === ";" || char === "}") return 24;
  if (char === " " && index % 4 === 0) return 10;
  // Deterministic subtle variation (no Math.random hydration/jitter issues)
  return 9 + (index % 7);
}

function getCharsCompletedBefore(checkpointIndex: number): number {
  let count = 0;
  for (let i = 0; i < checkpointIndex; i += 1) {
    count += codingCheckpoints[i].codeChunk.length;
  }
  return count;
}

export function useCodingAnimation(
  isInViewport: boolean
): UseCodingAnimationResult {
  const [state, setState] = useState<CodingAnimationState>(() =>
    getIdleState(false)
  );
  const [isDocVisible, setIsDocVisible] = useState(true);
  const [hasUserPaused, setHasUserPaused] = useState(false);

  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Respect prefers-reduced-motion after hydration
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const applyPreference = (matches: boolean) => {
      if (matches) {
        clearPendingTimer();
        startedRef.current = true;
        setState(getCompletedState(true));
      } else {
        setState((prev) =>
          prev.isReducedMotion ? getIdleState(false) : prev
        );
      }
    };

    applyPreference(mediaQuery.matches);

    const onChange = (event: MediaQueryListEvent) => {
      applyPreference(event.matches);
    };

    mediaQuery.addEventListener("change", onChange);
    return () => {
      mediaQuery.removeEventListener("change", onChange);
    };
  }, [clearPendingTimer]);

  // Pause when document tab is hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsDocVisible(document.visibilityState === "visible");
    };
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Auto-start when hero becomes visible in viewport
  useEffect(() => {
    if (
      !startedRef.current &&
      isInViewport &&
      isDocVisible &&
      !hasUserPaused &&
      !state.isReducedMotion &&
      state.phase === "idle"
    ) {
      startedRef.current = true;
      timerRef.current = window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          phase: "typing",
          statusMessage: codingCheckpoints[0].statusMessage,
        }));
      }, 220);
    }
    return clearPendingTimer;
  }, [
    clearPendingTimer,
    hasUserPaused,
    isDocVisible,
    isInViewport,
    state.isReducedMotion,
    state.phase,
  ]);

  // Drive the deterministic state machine
  useEffect(() => {
    clearPendingTimer();

    if (
      state.isReducedMotion ||
      hasUserPaused ||
      !isDocVisible ||
      !isInViewport
    ) {
      return undefined;
    }

    if (state.phase === "typing") {
      const checkpoint = codingCheckpoints[state.checkpointIndex];
      if (!checkpoint) return undefined;

      if (state.charIndex < checkpoint.codeChunk.length) {
        const nextChar = checkpoint.codeChunk[state.charIndex];
        const delay = getTypingDelayMs(nextChar, state.charIndex);

        timerRef.current = window.setTimeout(() => {
          setState((prev) => {
            if (prev.phase !== "typing") return prev;
            const cp = codingCheckpoints[prev.checkpointIndex];
            const nextCharIdx = prev.charIndex + 1;
            const ch = cp.codeChunk[prev.charIndex] ?? "";
            const totalDone =
              getCharsCompletedBefore(prev.checkpointIndex) + nextCharIdx;

            return {
              ...prev,
              charIndex: nextCharIdx,
              typedHtml:
                cp.language === "html" ? prev.typedHtml + ch : prev.typedHtml,
              typedCss:
                cp.language === "css" ? prev.typedCss + ch : prev.typedCss,
              activeLanguage: cp.language,
              activeFileLabel: cp.label,
              progress: Math.min(99, Math.round((totalDone / TOTAL_CHARS) * 100)),
            };
          });
        }, delay);
      } else {
        // Reached the end of this checkpoint: update preview snapshot cleanly
        timerRef.current = window.setTimeout(() => {
          setState((prev) => {
            if (prev.phase !== "typing") return prev;
            const cp = codingCheckpoints[prev.checkpointIndex];
            const isLast =
              prev.checkpointIndex >= codingCheckpoints.length - 1;

            if (isLast && cp.triggerBuild) {
              return {
                ...prev,
                phase: "building",
                previewHtml: cp.previewHtml,
                previewCss: cp.previewCss,
                statusMessage: "Rendering final preview",
                progress: 96,
              };
            }

            if (isLast) {
              return getCompletedState(false);
            }

            const nextIndex = prev.checkpointIndex + 1;
            const nextCp = codingCheckpoints[nextIndex];
            return {
              ...prev,
              checkpointIndex: nextIndex,
              charIndex: 0,
              previewHtml: cp.previewHtml,
              previewCss: cp.previewCss,
              activeLanguage: nextCp.language,
              activeFileLabel: nextCp.label,
              statusMessage: nextCp.statusMessage,
            };
          });
        }, checkpoint.pauseAfterMs);
      }
    } else if (state.phase === "building") {
      timerRef.current = window.setTimeout(() => {
        setState(getCompletedState(false));
      }, 480);
    }

    return clearPendingTimer;
  }, [
    clearPendingTimer,
    hasUserPaused,
    isDocVisible,
    isInViewport,
    state.charIndex,
    state.checkpointIndex,
    state.isReducedMotion,
    state.phase,
  ]);

  const pause = useCallback(() => {
    clearPendingTimer();
    setHasUserPaused(true);
    setState((prev) =>
      prev.phase === "typing" || prev.phase === "building"
        ? {
            ...prev,
            phase: "paused",
            statusMessage: "Demo paused",
          }
        : prev
    );
  }, [clearPendingTimer]);

  const resume = useCallback(() => {
    if (state.isReducedMotion) return;
    setHasUserPaused(false);
    setState((prev) => {
      if (prev.phase === "paused") {
        const cp = codingCheckpoints[prev.checkpointIndex];
        return {
          ...prev,
          phase: "typing",
          statusMessage: cp ? cp.statusMessage : "Resuming demo",
        };
      }
      return prev;
    });
  }, [state.isReducedMotion]);

  const togglePause = useCallback(() => {
    if (state.phase === "paused") {
      resume();
    } else if (state.phase === "typing" || state.phase === "building") {
      pause();
    }
  }, [pause, resume, state.phase]);

  const replay = useCallback(() => {
    clearPendingTimer();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState(getCompletedState(true));
      return;
    }
    startedRef.current = true;
    setHasUserPaused(false);
    setState({
      ...getIdleState(false),
      phase: "typing",
      statusMessage: codingCheckpoints[0].statusMessage,
    });
  }, [clearPendingTimer]);

  const activeCode = useMemo(() => {
    return state.activeLanguage === "html" ? state.typedHtml : state.typedCss;
  }, [state.activeLanguage, state.typedCss, state.typedHtml]);

  return {
    ...state,
    activeCode,
    pause,
    resume,
    togglePause,
    replay,
  };
}
