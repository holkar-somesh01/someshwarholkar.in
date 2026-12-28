"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildFrameUrl,
  buildOcclusionUrl,
  computeTimelineSnapshot,
  type TimelineSnapshot,
} from "@/data/robot-timeline";
import type { RobotAnimationManifest } from "@/types/coding.types";

const MAX_CACHE_DESKTOP = 72;
const MAX_CACHE_MOBILE = 52;
const PINNED_HEAD_DESKTOP = 24;
const PINNED_HEAD_MOBILE = 16;
const PRELOAD_AHEAD_DESKTOP = 24;
const PRELOAD_AHEAD_MOBILE = 16;
const MAX_CONCURRENT_LOADS = 4;

export type PlaybackLifecycleState =
  | "IDLE"
  | "PLAYING"
  | "COMPLETED"
  | "WAITING"
  | "REPLAYING"
  | "PAUSED";

interface UseFrameSequenceOptions {
  manifestUrl: string;
  isInViewport: boolean;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onFrameRendered?: (frameIndex: number, occlusionImg: HTMLImageElement | null) => void;
  autoReplay?: boolean;
  replayDelayMs?: number;
  pauseWhenOffscreen?: boolean;
  pauseWhenTabHidden?: boolean;
}

export interface UseFrameSequenceResult {
  manifest: RobotAnimationManifest | null;
  snapshot: TimelineSnapshot | null;
  isPlaying: boolean;
  isBuffering: boolean;
  isReducedMotion: boolean;
  loadError: string | null;
  bufferPercent: number;
  hasDrawnFirstFrame: boolean;
  play: () => void;
  pause: () => void;
  togglePause: () => void;
  replay: () => void;
  seekFrame: (frameIndex: number) => void;
  redrawCurrentFrame: () => void;
}

export function useFrameSequence({
  manifestUrl,
  isInViewport,
  canvasRef,
  onFrameRendered,
  autoReplay = false,
  replayDelayMs = 4000,
  pauseWhenOffscreen = true,
  pauseWhenTabHidden = true,
}: UseFrameSequenceOptions): UseFrameSequenceResult {
  const [manifest, setManifest] = useState<RobotAnimationManifest | null>(null);
  const [snapshot, setSnapshot] = useState<TimelineSnapshot | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bufferPercent, setBufferPercent] = useState(0);
  const [hasDrawnFirstFrame, setHasDrawnFirstFrame] = useState(false);
  const [isDocVisible, setIsDocVisible] = useState(true);

  const manifestRef = useRef<RobotAnimationManifest | null>(null);
  const useMobileRef = useRef(false);
  const timeSecRef = useRef(0);
  const displayedFrameRef = useRef(0);
  const isPlayingRef = useRef(false);
  const playbackStateRef = useRef<PlaybackLifecycleState>("IDLE");
  const isIdleLoopingRef = useRef(false);
  const lastReportedBufferPctRef = useRef(-1);
  const isPausedByUserRef = useRef(false);
  const isReducedRef = useRef(false);
  const lastDrawnFrameRef = useRef(-1);
  const lastSnapshotCharRef = useRef(-1);
  const lastSnapshotPhaseRef = useRef("");
  const lastSnapshotShowOutputRef = useRef(false);
  const lastRafTsRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);
  const waitingForReplayRef = useRef(false);
  const autoReplayRef = useRef(autoReplay);
  const replayDelayMsRef = useRef(replayDelayMs);
  const isInViewportRef = useRef(isInViewport);
  const isDocVisibleRef = useRef(true);
  const mountedRef = useRef(true);
  const firstFrameDrawnRef = useRef(false);
  const frameLoadFailuresRef = useRef(0);

  const canRunNow =
    (!pauseWhenTabHidden || isDocVisible) &&
    (!pauseWhenOffscreen || isInViewport);

  useEffect(() => {
    autoReplayRef.current = autoReplay;
    replayDelayMsRef.current = replayDelayMs;
    isInViewportRef.current = isInViewport;
    isDocVisibleRef.current = isDocVisible;
  }, [autoReplay, isDocVisible, isInViewport, replayDelayMs]);

  const clearReplayTimer = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  // Separate caches keyed by variant so switching desktop <-> mobile on resize
  // never shows stale-resolution frames as current after eviction.
  const variantGenRef = useRef(0);
  const inFlightRef = useRef<Set<number>>(new Set());
  const cacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const lruOrderRef = useRef<number[]>([]);

  // Tiny fingertip occlusion sprites (~1.7 KB total across 16 frames)
  const occlusionCacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const occlusionInFlightRef = useRef<Set<number>>(new Set());

  const onFrameRenderedRef = useRef(onFrameRendered);
  useEffect(() => {
    onFrameRenderedRef.current = onFrameRendered;
  }, [onFrameRendered]);

  const drawFrameToCanvas = useCallback(
    (frameIndex: number, img: HTMLImageElement): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;
      if (canvas.width === 0 || canvas.height === 0) return false;

      // Clear and draw with exact contain aspect matching (never crop or distort)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (iw > 0 && ih > 0) {
        const scale = Math.min(canvas.width / iw, canvas.height / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (canvas.width - dw) / 2;
        const dy = (canvas.height - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }

      lastDrawnFrameRef.current = frameIndex;
      displayedFrameRef.current = frameIndex;

      if (!firstFrameDrawnRef.current) {
        firstFrameDrawnRef.current = true;
        setHasDrawnFirstFrame(true);
      }

      const occImg = occlusionCacheRef.current.get(frameIndex) ?? null;
      onFrameRenderedRef.current?.(frameIndex, occImg);
      return true;
    },
    [canvasRef]
  );

  // Immediately re-paint current cached frame after canvas resize clears backing store
  const redrawCurrentFrame = useCallback(() => {
    const idx = lastDrawnFrameRef.current;
    if (idx < 0) return;
    const cached = cacheRef.current.get(idx);
    if (cached) {
      drawFrameToCanvas(idx, cached);
    }
  }, [drawFrameToCanvas]);

  const touchLru = useCallback((frameIndex: number) => {
    const order = lruOrderRef.current;
    const pos = order.indexOf(frameIndex);
    if (pos !== -1) order.splice(pos, 1);
    order.push(frameIndex);

    const maxEntries = useMobileRef.current ? MAX_CACHE_MOBILE : MAX_CACHE_DESKTOP;
    const pinnedCount = useMobileRef.current
      ? PINNED_HEAD_MOBILE
      : PINNED_HEAD_DESKTOP;
    let safety = order.length;
    while (order.length > maxEntries && safety > 0) {
      safety -= 1;
      const evictIdx = order.shift();
      if (evictIdx === undefined) break;
      // Keep opening frames pinned so automatic replay starts instantly with zero flash
      if (evictIdx === lastDrawnFrameRef.current || evictIdx < pinnedCount) {
        order.push(evictIdx);
        continue;
      }
      const img = cacheRef.current.get(evictIdx);
      if (img) {
        img.src = "";
        cacheRef.current.delete(evictIdx);
      }
    }
  }, []);

  const preloadOcclusionForFrame = useCallback(
    (m: RobotAnimationManifest, frameIndex: number) => {
      if (occlusionCacheRef.current.has(frameIndex)) return;
      if (occlusionInFlightRef.current.has(frameIndex)) return;
      const url = buildOcclusionUrl(m, frameIndex);
      if (!url) return;

      occlusionInFlightRef.current.add(frameIndex);
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        occlusionInFlightRef.current.delete(frameIndex);
        if (!mountedRef.current) return;
        occlusionCacheRef.current.set(frameIndex, img);
        if (lastDrawnFrameRef.current === frameIndex) {
          onFrameRenderedRef.current?.(frameIndex, img);
        }
      };
      img.onerror = () => {
        occlusionInFlightRef.current.delete(frameIndex);
      };
      img.src = url;
    },
    []
  );

  const preloadFrame = useCallback(
    (m: RobotAnimationManifest, frameIndex: number) => {
      if (frameIndex < 0 || frameIndex >= m.frameCount) return;
      if (cacheRef.current.has(frameIndex)) return;
      if (inFlightRef.current.has(frameIndex)) return;
      if (inFlightRef.current.size >= MAX_CONCURRENT_LOADS) return;

      const gen = variantGenRef.current;
      const mobileVariant = useMobileRef.current;
      inFlightRef.current.add(frameIndex);

      const img = new window.Image();
      img.decoding = "async";

      img.onload = () => {
        if (gen === variantGenRef.current) {
          inFlightRef.current.delete(frameIndex);
        }
        if (!mountedRef.current || gen !== variantGenRef.current) {
          img.src = "";
          return;
        }

        frameLoadFailuresRef.current = 0;
        cacheRef.current.set(frameIndex, img);
        touchLru(frameIndex);

        if (!firstFrameDrawnRef.current && frameIndex === 0) {
          drawFrameToCanvas(0, img);
        } else if (isReducedRef.current && frameIndex === m.frameCount - 1) {
          drawFrameToCanvas(frameIndex, img);
        } else if (!isPlayingRef.current && frameIndex === displayedFrameRef.current) {
          drawFrameToCanvas(frameIndex, img);
        }

        const preloadTarget = Math.min(
          m.frameCount,
          mobileVariant ? PRELOAD_AHEAD_MOBILE : PRELOAD_AHEAD_DESKTOP
        );
        if (!firstFrameDrawnRef.current && lastDrawnFrameRef.current < preloadTarget) {
          let loadedCount = 0;
          for (let i = 0; i < preloadTarget; i += 1) {
            if (cacheRef.current.has(i)) loadedCount += 1;
          }
          const pct = Math.round((loadedCount / preloadTarget) * 100);
          const bucket = Math.floor(pct / 10) * 10;
          if (bucket !== lastReportedBufferPctRef.current) {
            lastReportedBufferPctRef.current = bucket;
            setBufferPercent(pct);
          }
        }
      };

      img.onerror = () => {
        if (gen === variantGenRef.current) {
          inFlightRef.current.delete(frameIndex);
          frameLoadFailuresRef.current += 1;
          if (frameIndex === 0 && !firstFrameDrawnRef.current) {
            setLoadError("Unable to load animation frame.");
            setIsBuffering(false);
            isPlayingRef.current = false;
            setIsPlaying(false);
          } else if (frameLoadFailuresRef.current >= 4) {
            setLoadError("Network error while loading animation frames.");
            setIsBuffering(false);
            isPlayingRef.current = false;
            setIsPlaying(false);
          }
        }
      };

      img.src = buildFrameUrl(m, frameIndex, mobileVariant);
    },
    [drawFrameToCanvas, touchLru]
  );

  const pumpPreloadWindow = useCallback(
    (m: RobotAnimationManifest, currentFrameIndex: number) => {
      const ahead = useMobileRef.current
        ? PRELOAD_AHEAD_MOBILE
        : PRELOAD_AHEAD_DESKTOP;

      if (!cacheRef.current.has(currentFrameIndex)) {
        preloadFrame(m, currentFrameIndex);
      }
      preloadOcclusionForFrame(m, currentFrameIndex);

      for (let offset = 1; offset <= ahead; offset += 1) {
        const idx = currentFrameIndex + offset;
        if (idx >= m.frameCount) break;
        preloadOcclusionForFrame(m, idx);
        if (inFlightRef.current.size >= MAX_CONCURRENT_LOADS) continue;
        if (!cacheRef.current.has(idx)) {
          preloadFrame(m, idx);
        }
      }
    },
    [preloadFrame, preloadOcclusionForFrame]
  );

  const emitSnapshotForFrame = useCallback(
    (
      m: RobotAnimationManifest,
      frameIndex: number,
      paused: boolean,
      force = false
    ) => {
      const next = computeTimelineSnapshot(frameIndex, m, paused);
      if (
        force ||
        next.phase !== lastSnapshotPhaseRef.current ||
        next.charCount !== lastSnapshotCharRef.current ||
        next.showOutputOnLaptop !== lastSnapshotShowOutputRef.current
      ) {
        lastSnapshotPhaseRef.current = next.phase;
        lastSnapshotCharRef.current = next.charCount;
        lastSnapshotShowOutputRef.current = next.showOutputOnLaptop;
        setSnapshot(next);
      }
    },
    []
  );

  // Lifecycle cleanup
  useEffect(() => {
    mountedRef.current = true;
    const cache = cacheRef.current;
    const inFlight = inFlightRef.current;
    const occCache = occlusionCacheRef.current;
    const occInFlight = occlusionInFlightRef.current;

    return () => {
      mountedRef.current = false;
      clearReplayTimer();
      waitingForReplayRef.current = false;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      cache.forEach((img) => {
        img.src = "";
      });
      cache.clear();
      lruOrderRef.current = [];
      inFlight.clear();
      occCache.forEach((img) => {
        img.src = "";
      });
      occCache.clear();
      occInFlight.clear();
    };
  }, [clearReplayTimer]);

  // Track responsive variant (mobile < 768px vs desktop >= 768px) cleanly
  useEffect(() => {
    useMobileRef.current = window.innerWidth < 768;

    const onResize = () => {
      const nextMobile = window.innerWidth < 768;
      if (nextMobile === useMobileRef.current) return;
      useMobileRef.current = nextMobile;
      variantGenRef.current += 1;

      // Preserve currently drawn frame visually while swapping cached variant pool
      const currentIdx = lastDrawnFrameRef.current;
      const keepCurrent =
        currentIdx >= 0 ? cacheRef.current.get(currentIdx) : undefined;
      cacheRef.current.forEach((img, idx) => {
        if (idx !== currentIdx) img.src = "";
      });
      cacheRef.current.clear();
      lruOrderRef.current = [];
      inFlightRef.current.clear();
      if (keepCurrent && currentIdx >= 0) {
        // Re-fetch high/low variant cleanly for current index without blanking canvas
        const m = manifestRef.current;
        if (m) preloadFrame(m, currentIdx);
      }
      const m = manifestRef.current;
      if (m) pumpPreloadWindow(m, Math.max(0, displayedFrameRef.current));
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [preloadFrame, pumpPreloadWindow]);

  // Document visibility pause
  useEffect(() => {
    const onVis = () => {
      setIsDocVisible(document.visibilityState === "visible");
    };
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = (matches: boolean) => {
      isReducedRef.current = matches;
      setIsReducedMotion(matches);
      const m = manifestRef.current;
      if (matches && m) {
        clearReplayTimer();
        waitingForReplayRef.current = false;
        const lastIdx = m.frameCount - 1;
        timeSecRef.current = lastIdx / m.fps;
        displayedFrameRef.current = lastIdx;
        isPlayingRef.current = false;
        setIsPlaying(false);
        setIsBuffering(false);
        const cached = cacheRef.current.get(lastIdx);
        if (cached) {
          drawFrameToCanvas(lastIdx, cached);
        } else {
          preloadFrame(m, lastIdx);
        }
        emitSnapshotForFrame(m, lastIdx, false, true);
      }
    };

    apply(mq.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [clearReplayTimer, drawFrameToCanvas, emitSnapshotForFrame, preloadFrame]);

  // Fetch animation manifest once
  useEffect(() => {
    const controller = new AbortController();

    fetch(manifestUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load animation manifest (${res.status})`);
        }
        return res.json() as Promise<RobotAnimationManifest>;
      })
      .then((data) => {
        if (!mountedRef.current) return;
        manifestRef.current = data;
        setManifest(data);

        if (isReducedRef.current) {
          const lastIdx = data.frameCount - 1;
          timeSecRef.current = lastIdx / data.fps;
          displayedFrameRef.current = lastIdx;
          setIsBuffering(false);
          setIsPlaying(false);
          isPlayingRef.current = false;
          emitSnapshotForFrame(data, lastIdx, false, true);
          preloadFrame(data, lastIdx);
        } else {
          timeSecRef.current = 0;
          displayedFrameRef.current = 0;
          emitSnapshotForFrame(data, 0, false, true);
          pumpPreloadWindow(data, 0);
          isPlayingRef.current = true;
          setIsPlaying(true);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (!mountedRef.current) return;
        setLoadError(
          err instanceof Error ? err.message : "Unable to load robot animation"
        );
        setIsBuffering(false);
      });

    return () => controller.abort();
  }, [emitSnapshotForFrame, manifestUrl, preloadFrame, pumpPreloadWindow]);

  const startSynchronizedReplay = useCallback(() => {
    const m = manifestRef.current;
    if (!m) return;
    clearReplayTimer();
    waitingForReplayRef.current = false;
    if (isReducedRef.current) {
      const lastIdx = m.frameCount - 1;
      timeSecRef.current = lastIdx / m.fps;
      displayedFrameRef.current = lastIdx;
      emitSnapshotForFrame(m, lastIdx, false, true);
      return;
    }
    // Reset ALL animation state atomically without clearing the canvas first,
    // preventing black/blank flashes while keeping only one rAF controller active.
    playbackStateRef.current = "REPLAYING";
    frameLoadFailuresRef.current = 0;
    timeSecRef.current = 0;
    displayedFrameRef.current = 0;
    lastDrawnFrameRef.current = -1;
    lastRafTsRef.current = null;
    isIdleLoopingRef.current = false;
    isPausedByUserRef.current = false;
    isPlayingRef.current = true;
    playbackStateRef.current = "PLAYING";
    setLoadError(null);
    setIsPlaying(true);
    pumpPreloadWindow(m, 0);
    emitSnapshotForFrame(m, 0, false, true);
  }, [clearReplayTimer, emitSnapshotForFrame, pumpPreloadWindow]);

  const scheduleAutoReplay = useCallback(() => {
    clearReplayTimer();
    if (
      !mountedRef.current ||
      !autoReplayRef.current ||
      isReducedRef.current ||
      isPausedByUserRef.current
    ) {
      waitingForReplayRef.current = false;
      return;
    }
    waitingForReplayRef.current = true;
    playbackStateRef.current = "WAITING";
    // Pre-warm opening frames during the pause so replay starts with zero stall
    if (manifestRef.current) {
      pumpPreloadWindow(manifestRef.current, 0);
    }
    const allowedNow =
      (!pauseWhenTabHidden || isDocVisibleRef.current) &&
      (!pauseWhenOffscreen || isInViewportRef.current);
    if (!allowedNow) return;

    const delay = Math.max(0, replayDelayMsRef.current);
    replayTimerRef.current = window.setTimeout(() => {
      replayTimerRef.current = null;
      if (
        !mountedRef.current ||
        !autoReplayRef.current ||
        !waitingForReplayRef.current ||
        isReducedRef.current ||
        isPausedByUserRef.current
      ) {
        waitingForReplayRef.current = false;
        return;
      }
      const stillVisible =
        (!pauseWhenTabHidden || isDocVisibleRef.current) &&
        (!pauseWhenOffscreen || isInViewportRef.current);
      if (!stillVisible) return;
      startSynchronizedReplay();
    }, delay);
  }, [clearReplayTimer, pauseWhenOffscreen, pauseWhenTabHidden, pumpPreloadWindow, startSynchronizedReplay]);

  // Suspend pending replay timer when offscreen/hidden; reschedule cleanly when visible again
  useEffect(() => {
    if (!waitingForReplayRef.current) return;
    if (!canRunNow || !autoReplay || isReducedMotion || isPausedByUserRef.current) {
      clearReplayTimer();
      return;
    }
    if (replayTimerRef.current === null) {
      scheduleAutoReplay();
    }
  }, [autoReplay, canRunNow, clearReplayTimer, isReducedMotion, scheduleAutoReplay]);

  // Single master requestAnimationFrame controller (frame index drives ALL state)
  useEffect(() => {
    if (!manifest || isReducedMotion || !canRunNow || loadError) {
      lastRafTsRef.current = null;
      return undefined;
    }

    const lastIdx = manifest.frameCount - 1;
    const maxPlayTimeSec = lastIdx / manifest.fps;
    const idleSpec = manifest.idleLoop;
    const hasIdleSegment =
      idleSpec?.mode === "segment" &&
      idleSpec.startFrame >= 0 &&
      idleSpec.endFrame > idleSpec.startFrame &&
      idleSpec.endFrame <= lastIdx;

    const tick = (nowTs: number) => {
      if (!mountedRef.current) return;

      const lastTs = lastRafTsRef.current;
      lastRafTsRef.current = nowTs;
      const dtSec = lastTs === null ? 0 : Math.min(0.05, (nowTs - lastTs) / 1000);

      if (isIdleLoopingRef.current && hasIdleSegment && !isPausedByUserRef.current) {
        const segLen = idleSpec.endFrame - idleSpec.startFrame + 1;
        const segOffset =
          Math.floor(timeSecRef.current * manifest.fps) % segLen;
        const idleFrameIdx = idleSpec.startFrame + segOffset;

        const cachedIdle = cacheRef.current.get(idleFrameIdx);
        if (!cachedIdle) {
          pumpPreloadWindow(manifest, idleFrameIdx);
          rafIdRef.current = window.requestAnimationFrame(tick);
          return;
        }

        if (lastDrawnFrameRef.current !== idleFrameIdx) {
          drawFrameToCanvas(idleFrameIdx, cachedIdle);
          touchLru(idleFrameIdx);
        }

        // Preserve completed laptop output, typed code, and Preview Ready state during idle loop
        emitSnapshotForFrame(manifest, lastIdx, false);
        timeSecRef.current += dtSec;
        rafIdRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const targetFrameIdx = Math.min(
        lastIdx,
        Math.floor(timeSecRef.current * manifest.fps)
      );

      // Keep bounded preload window filled ahead of current frame
      pumpPreloadWindow(manifest, targetFrameIdx);

      const cachedImg = cacheRef.current.get(targetFrameIdx);

      if (isPlayingRef.current && !isPausedByUserRef.current) {
        // Strict sync: if the required frame has not loaded yet, pause the shared clock
        // so code typing and preview state NEVER advance ahead of the robot.
        if (!cachedImg) {
          setIsBuffering(true);
          rafIdRef.current = window.requestAnimationFrame(tick);
          return;
        }

        setIsBuffering(false);

        if (lastDrawnFrameRef.current !== targetFrameIdx) {
          drawFrameToCanvas(targetFrameIdx, cachedImg);
          touchLru(targetFrameIdx);
        }

        // Derive ALL timeline state strictly from the displayed frame index
        emitSnapshotForFrame(manifest, targetFrameIdx, false);

        if (targetFrameIdx >= lastIdx) {
          emitSnapshotForFrame(manifest, lastIdx, false, true);
          if (hasIdleSegment) {
            isIdleLoopingRef.current = true;
            timeSecRef.current = 0;
            rafIdRef.current = window.requestAnimationFrame(tick);
            return;
          }
          timeSecRef.current = maxPlayTimeSec;
          isIdleLoopingRef.current = false;
          isPlayingRef.current = false;
          playbackStateRef.current = "COMPLETED";
          setIsPlaying(false);
          if (autoReplayRef.current) {
            scheduleAutoReplay();
          }
          return;
        }

        timeSecRef.current = Math.min(maxPlayTimeSec, timeSecRef.current + dtSec);
      } else if (cachedImg && lastDrawnFrameRef.current !== targetFrameIdx) {
        drawFrameToCanvas(targetFrameIdx, cachedImg);
        emitSnapshotForFrame(manifest, targetFrameIdx, isPausedByUserRef.current, true);
        setIsBuffering(false);
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastRafTsRef.current = null;
    };
  }, [
    canRunNow,
    drawFrameToCanvas,
    emitSnapshotForFrame,
    isPlaying,
    isReducedMotion,
    loadError,
    manifest,
    pumpPreloadWindow,
    scheduleAutoReplay,
    touchLru,
  ]);

  const play = useCallback(() => {
    const m = manifestRef.current;
    if (!m || isReducedRef.current) return;
    clearReplayTimer();
    waitingForReplayRef.current = false;
    const lastIdx = m.frameCount - 1;
    if (displayedFrameRef.current >= lastIdx) {
      timeSecRef.current = 0;
      displayedFrameRef.current = 0;
      lastDrawnFrameRef.current = -1;
    }
    isPausedByUserRef.current = false;
    isPlayingRef.current = true;
    lastRafTsRef.current = null;
    setLoadError(null);
    setIsPlaying(true);
    emitSnapshotForFrame(m, displayedFrameRef.current, false, true);
  }, [clearReplayTimer, emitSnapshotForFrame]);

  const pause = useCallback(() => {
    const m = manifestRef.current;
    clearReplayTimer();
    waitingForReplayRef.current = false;
    isPausedByUserRef.current = true;
    isPlayingRef.current = false;
    playbackStateRef.current = "PAUSED";
    lastRafTsRef.current = null;
    setIsPlaying(false);
    if (m) {
      emitSnapshotForFrame(m, displayedFrameRef.current, true, true);
    }
  }, [clearReplayTimer, emitSnapshotForFrame]);

  const togglePause = useCallback(() => {
    if (isPlayingRef.current) {
      pause();
    } else {
      play();
    }
  }, [pause, play]);

  const replay = useCallback(() => {
    startSynchronizedReplay();
  }, [startSynchronizedReplay]);

  const seekFrame = useCallback(
    (targetIdx: number) => {
      const m = manifestRef.current;
      if (!m) return;
      clearReplayTimer();
      waitingForReplayRef.current = false;
      const clampedIdx = Math.max(0, Math.min(m.frameCount - 1, Math.floor(targetIdx)));
      timeSecRef.current = clampedIdx / m.fps;
      displayedFrameRef.current = clampedIdx;
      const cached = cacheRef.current.get(clampedIdx);
      if (cached) {
        drawFrameToCanvas(clampedIdx, cached);
        setIsBuffering(false);
      } else {
        preloadFrame(m, clampedIdx);
        preloadOcclusionForFrame(m, clampedIdx);
      }
      emitSnapshotForFrame(m, clampedIdx, !isPlayingRef.current, true);
    },
    [clearReplayTimer, drawFrameToCanvas, emitSnapshotForFrame, preloadFrame, preloadOcclusionForFrame]
  );

  return {
    manifest,
    snapshot,
    isPlaying,
    isBuffering,
    isReducedMotion,
    loadError,
    bufferPercent,
    hasDrawnFirstFrame,
    play,
    pause,
    togglePause,
    replay,
    seekFrame,
    redrawCurrentFrame,
  };
}
