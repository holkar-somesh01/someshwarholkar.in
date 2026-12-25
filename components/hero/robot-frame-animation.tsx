"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_VIRTUAL_HEIGHT,
  DEFAULT_VIRTUAL_WIDTH,
  LaptopScreen,
  solveScreenHomography,
} from "@/components/hero/laptop-screen";
import {
  interpolateScreenQuad,
  type TimelineSnapshot,
} from "@/data/robot-timeline";
import type { RobotAnimationManifest } from "@/types/coding.types";

interface RobotFrameAnimationProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  manifest: RobotAnimationManifest | null;
  snapshot: TimelineSnapshot | null;
  isBuffering: boolean;
  isReducedMotion: boolean;
  bufferPercent: number;
  hasDrawnFirstFrame: boolean;
  loadError: string | null;
  alt: string;
  fallbackPosterSrc: string;
  fallbackCompletePosterSrc: string;
  fallbackAspectWidth: number;
  fallbackAspectHeight: number;
  onRedrawRequest: () => void;
  onRegisterFrameCallback?: (
    cb: (frameIndex: number, occlusionImg: HTMLImageElement | null) => void
  ) => void;
}

export function RobotFrameAnimation({
  canvasRef,
  manifest,
  snapshot,
  isBuffering,
  isReducedMotion,
  bufferPercent,
  hasDrawnFirstFrame,
  loadError,
  alt,
  fallbackPosterSrc,
  fallbackCompletePosterSrc,
  fallbackAspectWidth,
  fallbackAspectHeight,
  onRedrawRequest,
  onRegisterFrameCallback,
}: RobotFrameAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const occlusionCanvasRef = useRef<HTMLCanvasElement>(null);
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const aspectW = manifest?.crop.width ?? fallbackAspectWidth;
  const aspectH = manifest?.crop.height ?? fallbackAspectHeight;
  const virtualW =
    manifest?.screenCalibration?.virtualWidth ?? DEFAULT_VIRTUAL_WIDTH;
  const virtualH =
    manifest?.screenCalibration?.virtualHeight ?? DEFAULT_VIRTUAL_HEIGHT;

  // Imperatively sync canvas backing resolution (DPR-clamped) and immediately redraw
  // the current cached frame so resizing never blanks out the robot.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      sizeRef.current = { width: rect.width, height: rect.height };
      setSize((prev) =>
        Math.abs(prev.width - rect.width) > 0.5 ||
        Math.abs(prev.height - rect.height) > 0.5
          ? { width: rect.width, height: rect.height }
          : prev
      );

      const canvas = canvasRef.current;
      if (canvas) {
        const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
          onRedrawRequest();
        }
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    window.addEventListener("resize", updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [canvasRef, onRedrawRequest]);

  // Imperatively sync perspective homography and optional fingertip occlusion per frame
  const handleFrameUpdate = useCallback(
    (frameIndex: number, occlusionImg: HTMLImageElement | null) => {
      if (!manifest) return;
      const { width, height } = sizeRef.current;
      if (width > 0 && height > 0 && overlayRef.current) {
        const quad = interpolateScreenQuad(frameIndex, manifest.screenKeyframes);
        const transform = solveScreenHomography(
          quad,
          width,
          height,
          virtualW,
          virtualH
        );
        if (transform) {
          overlayRef.current.style.transform = transform;
        }
      }

      const occCanvas = occlusionCanvasRef.current;
      const occSpec = manifest.occlusion;
      if (occCanvas && occSpec) {
        const ctx = occCanvas.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, occCanvas.width, occCanvas.height);
          if (occlusionImg && occSpec.frames.includes(frameIndex)) {
            ctx.drawImage(occlusionImg, 0, 0, occCanvas.width, occCanvas.height);
          }
        }
      }
    },
    [manifest, virtualH, virtualW]
  );

  useEffect(() => {
    onRegisterFrameCallback?.(handleFrameUpdate);
  }, [handleFrameUpdate, onRegisterFrameCallback]);

  const activeQuad = useMemo(
    () =>
      interpolateScreenQuad(
        snapshot?.frameIndex ?? 0,
        manifest?.screenKeyframes ?? []
      ),
    [manifest?.screenKeyframes, snapshot?.frameIndex]
  );

  const posterSrc = manifest
    ? isReducedMotion
      ? manifest.completePosterUrl
      : manifest.posterUrl
    : isReducedMotion
      ? fallbackCompletePosterSrc
      : fallbackPosterSrc;

  const occSpec = manifest?.occlusion;

  return (
    <div id="coding-demo" className="flex w-full flex-col items-center lg:items-end">
      {/* Shared responsive coordinate container keeping contact shadow, robot, laptop overlay & occlusion locked 1:1 */}
      <div
        ref={containerRef}
        className="relative w-full max-w-[min(100%,520px)] select-none sm:max-w-[560px] lg:mr-[4%] lg:max-w-[min(100%,640px,74svh)] xl:mr-[6%] xl:max-w-[min(100%,690px,76svh)]"
        style={{ aspectRatio: `${aspectW} / ${aspectH}` }}
      >
        {/* Layer 3: Soft directional floor contact shadow grounding chair wheels, shoes, and desk legs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(ellipse 22% 3.8% at 27% 90%, rgba(6, 8, 14, 0.5) 0%, rgba(6, 8, 14, 0) 100%), radial-gradient(ellipse 21% 4.2% at 50% 93%, rgba(6, 8, 14, 0.55) 0%, rgba(6, 8, 14, 0) 100%), radial-gradient(ellipse 20% 3.5% at 71% 96%, rgba(6, 8, 14, 0.44) 0%, rgba(6, 8, 14, 0) 100%)",
            filter: "blur(8px)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              "radial-gradient(ellipse 36% 6% at 50% 93.5%, rgba(6, 9, 18, 0.34) 0%, rgba(6, 9, 18, 0) 100%)",
            filter: "blur(16px)",
          }}
        />

        {/* Layer 4: Immediate transparent poster shown before frame 0 decodes or on error */}
        {(!hasDrawnFirstFrame || Boolean(loadError)) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={posterSrc}
            alt={alt}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 z-20 h-full w-full object-contain"
          />
        )}

        {/* Layer 4: Hardware-accelerated transparent RGBA canvas (no color/brightness filters) */}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={alt}
          className={`relative z-20 h-full w-full ${loadError ? "opacity-0" : "opacity-100"}`}
        />

        {/* Layer 5: Perspective-calibrated live code editor & sandboxed output inside the laptop */}
        {manifest && snapshot && size.width > 0 && size.height > 0 && (
          <div className="pointer-events-none absolute inset-0 z-30">
            <LaptopScreen
              overlayRef={overlayRef}
              quad={activeQuad}
              containerWidth={size.width}
              containerHeight={size.height}
              virtualWidth={virtualW}
              virtualHeight={virtualH}
              code={snapshot.activeCode}
              language={snapshot.activeLanguage}
              fileLabel={snapshot.activeFileLabel}
              phase={snapshot.phase}
              rawPhase={snapshot.rawPhase}
              progress={snapshot.progress}
              previewHtml={snapshot.previewHtml}
              previewCss={snapshot.previewCss}
              shouldPreparePreview={snapshot.shouldPreparePreview}
              isSourceValid={snapshot.isSourceValid}
              validationError={snapshot.validationError}
              showOutput={snapshot.showOutputOnLaptop}
              showCursor={snapshot.isTypingCursorVisible}
            />
          </div>
        )}

        {/* Layer 5b: Real-world fingertip occlusion overlay for the 16 frames crossing bottom-left bezel */}
        {occSpec && (
          <canvas
            ref={occlusionCanvasRef}
            aria-hidden="true"
            width={occSpec.sourceRectPx.width}
            height={occSpec.sourceRectPx.height}
            className="pointer-events-none absolute z-30"
            style={{
              left: `${occSpec.rectNormalized.x * 100}%`,
              top: `${occSpec.rectNormalized.y * 100}%`,
              width: `${occSpec.rectNormalized.width * 100}%`,
              height: `${occSpec.rectNormalized.height * 100}%`,
            }}
          />
        )}

        {isBuffering && !isReducedMotion && !loadError && !hasDrawnFirstFrame && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-medium text-muted ring-1 ring-border"
          >
            Loading {bufferPercent}%
          </div>
        )}

        {loadError && (
          <div
            role="status"
            className="absolute bottom-3 left-1/2 z-40 -translate-x-1/2 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-medium text-muted ring-1 ring-border"
          >
            Static view active
          </div>
        )}
      </div>
    </div>
  );
}
