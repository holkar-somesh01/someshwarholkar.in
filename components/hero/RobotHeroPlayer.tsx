"use client";

import { useCallback, useRef } from "react";
import { portfolioConfig, robotAnimationConfig } from "@/config/portfolio.config";
import { useFrameSequence } from "@/hooks/use-frame-sequence";
import { RobotFrameAnimation } from "@/components/hero/robot-frame-animation";
import { InspectDemoDialog } from "@/components/hero/inspect-demo-dialog";

interface RobotHeroPlayerProps {
  isInViewport: boolean;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
}

/**
 * Isolated animation boundary for the Hero robot & laptop coding demo.
 * Keeping `useFrameSequence` inside this component prevents every animation
 * frame tick from re-rendering HeroContent, TypedHeadline, RoomLightSwitch,
 * or InteractiveShelf.
 */
export function RobotHeroPlayer({
  isInViewport,
  dialogRef,
}: RobotHeroPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameCallbackRef = useRef<
    ((frameIndex: number, occlusionImg: HTMLImageElement | null) => void) | null
  >(null);

  const handleRegisterFrameCallback = useCallback(
    (cb: (frameIndex: number, occlusionImg: HTMLImageElement | null) => void) => {
      frameCallbackRef.current = cb;
    },
    []
  );

  const handleFrameRendered = useCallback(
    (frameIndex: number, occlusionImg: HTMLImageElement | null) => {
      frameCallbackRef.current?.(frameIndex, occlusionImg);
    },
    []
  );

  const sequence = useFrameSequence({
    manifestUrl: portfolioConfig.assets.robotAnimationManifestUrl,
    isInViewport,
    canvasRef,
    onFrameRendered: handleFrameRendered,
    autoReplay: robotAnimationConfig.autoReplay,
    replayDelayMs: robotAnimationConfig.replayDelayMs,
    pauseWhenOffscreen: robotAnimationConfig.pauseWhenOffscreen,
    pauseWhenTabHidden: robotAnimationConfig.pauseWhenTabHidden,
  });

  const snap = sequence.snapshot;

  return (
    <>
      <RobotFrameAnimation
        canvasRef={canvasRef}
        manifest={sequence.manifest}
        snapshot={snap}
        isBuffering={sequence.isBuffering}
        isReducedMotion={sequence.isReducedMotion}
        bufferPercent={sequence.bufferPercent}
        hasDrawnFirstFrame={sequence.hasDrawnFirstFrame}
        loadError={sequence.loadError}
        alt={portfolioConfig.assets.robot.alt}
        fallbackPosterSrc={portfolioConfig.assets.robot.posterUrl}
        fallbackCompletePosterSrc={
          portfolioConfig.assets.robot.completePosterUrl
        }
        fallbackAspectWidth={portfolioConfig.assets.robot.width}
        fallbackAspectHeight={portfolioConfig.assets.robot.height}
        onRedrawRequest={sequence.redrawCurrentFrame}
        onRegisterFrameCallback={handleRegisterFrameCallback}
      />

      <InspectDemoDialog
        dialogRef={dialogRef}
        typedHtml={snap?.typedHtml ?? ""}
        showCursor={snap?.isTypingCursorVisible ?? false}
        isSourceValid={snap?.isSourceValid ?? true}
        showOutput={snap?.showOutputOnLaptop ?? false}
        previewHtml={snap?.previewHtml ?? ""}
        previewCss={snap?.previewCss ?? ""}
      />
    </>
  );
}
