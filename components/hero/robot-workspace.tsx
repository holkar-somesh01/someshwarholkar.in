"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImageOff, Pause, Play, RotateCcw } from "lucide-react";
import { LaptopScreen } from "@/components/hero/laptop-screen";
import { INITIAL_PREVIEW_SNAPSHOT } from "@/data/coding-demo";
import type {
  CodeLanguage,
  CodingPhase,
  RobotTimelinePhase,
  ScreenQuad,
} from "@/types/coding.types";

interface RobotWorkspaceProps {
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  screenQuad: ScreenQuad;
  code: string;
  language: CodeLanguage;
  fileLabel: string;
  phase: CodingPhase;
  progress: number;
  previewHtml?: string;
  previewCss?: string;
  isReducedMotion: boolean;
  onTogglePause: () => void;
  onReplay: () => void;
}

function mapCodingPhase(phase: CodingPhase): RobotTimelinePhase {
  switch (phase) {
    case "idle":
      return "ready";
    case "building":
      return "rendering";
    default:
      return phase;
  }
}

/**
 * Legacy static-PNG presentation boundary preserved for fallback usage
 * or future replacement with a rigged 3D GLB model.
 */
export function RobotWorkspace({
  imageSrc,
  imageAlt,
  imageWidth,
  imageHeight,
  screenQuad,
  code,
  language,
  fileLabel,
  phase,
  progress,
  previewHtml = INITIAL_PREVIEW_SNAPSHOT.html,
  previewCss = INITIAL_PREVIEW_SNAPSHOT.css,
  isReducedMotion,
  onTogglePause,
  onReplay,
}: RobotWorkspaceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize((prev) =>
          Math.abs(prev.width - rect.width) > 0.5 ||
          Math.abs(prev.height - rect.height) > 0.5
            ? { width: rect.width, height: rect.height }
            : prev
        );
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const timelinePhase = mapCodingPhase(phase);
  const canTogglePause =
    !isReducedMotion &&
    (phase === "typing" || phase === "building" || phase === "paused");

  return (
    <div className="flex w-full flex-col items-center">
      <div
        ref={containerRef}
        className="relative w-full max-w-[660px] select-none"
        style={{ aspectRatio: `${imageWidth} / ${imageHeight}` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8%] rounded-full bg-radial from-accent/10 via-transparent to-transparent blur-2xl dark:from-accent/18"
        />

        {imageFailed ? (
          <div
            role="img"
            aria-label="Coding robot illustration unavailable"
            className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-8 text-center"
          >
            <ImageOff className="mb-3 h-8 w-8 text-muted" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">
              Robot asset unavailable
            </p>
            <p className="mt-1 text-xs text-muted">
              Expected image at <code>{imageSrc}</code>
            </p>
          </div>
        ) : (
          <>
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={imageWidth}
              height={imageHeight}
              priority
              sizes="(max-width: 768px) 92vw, (max-width: 1280px) 52vw, 660px"
              onError={() => setImageFailed(true)}
              className="relative h-full w-full object-contain drop-shadow-[0_18px_36px_rgba(16,19,47,0.12)] dark:drop-shadow-[0_20px_44px_rgba(0,0,0,0.48)]"
            />

            <LaptopScreen
              quad={screenQuad}
              containerWidth={size.width}
              containerHeight={size.height}
              code={code}
              language={language}
              fileLabel={fileLabel}
              phase={timelinePhase}
              rawPhase={timelinePhase}
              progress={progress}
              previewHtml={previewHtml}
              previewCss={previewCss}
              shouldPreparePreview={phase === "complete"}
              isSourceValid={phase === "complete"}
              validationError={null}
              showOutput={phase === "complete"}
              showCursor={phase === "idle" || phase === "typing"}
            />
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        {canTogglePause && (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={
              phase === "paused"
                ? "Resume coding animation"
                : "Pause coding animation"
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            {phase === "paused" ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onReplay}
          aria-label="Replay coding animation"
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Replay
        </button>
      </div>
    </div>
  );
}
