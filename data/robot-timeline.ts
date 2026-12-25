import {
  FULL_CSS_SOURCE,
  FULL_HTML_SOURCE,
  INITIAL_PREVIEW_SNAPSHOT,
  validateDemoSource,
} from "@/data/coding-demo";
import type {
  CodeLanguage,
  RobotAnimationManifest,
  RobotTimelinePhase,
  ScreenKeyframe,
  ScreenQuad,
} from "@/types/coding.types";

const TOTAL_HTML_CHARS = FULL_HTML_SOURCE.length;

export interface TimelineSnapshot {
  readonly frameIndex: number;
  readonly timeSec: number;
  readonly phase: RobotTimelinePhase;
  readonly rawPhase: RobotTimelinePhase;
  readonly statusMessage: string;
  readonly progress: number;
  readonly typedHtml: string;
  readonly fullCss: string;
  readonly activeCode: string;
  readonly activeLanguage: CodeLanguage;
  readonly activeFileLabel: string;
  readonly previewHtml: string;
  readonly previewCss: string;
  readonly isSourceValid: boolean;
  readonly validationError: string | null;
  readonly shouldPreparePreview: boolean;
  readonly showOutputOnLaptop: boolean;
  readonly isTypingCursorVisible: boolean;
  readonly charCount: number;
}

export function getPhaseAtTime(
  timeSec: number,
  timeline: RobotAnimationManifest["timeline"]
): RobotTimelinePhase {
  if (timeSec < timeline.readyEndSec) return "ready";
  if (timeSec < timeline.typingEndSec) return "typing";
  if (timeSec < timeline.savingEndSec) return "saving";
  if (timeSec < timeline.renderingEndSec) return "rendering";
  if (timeSec < timeline.inspectingEndSec) return "inspecting";
  return "complete";
}

export function getStatusMessage(phase: RobotTimelinePhase): string {
  switch (phase) {
    case "ready":
      return "Coding...";
    case "typing":
      return "Coding...";
    case "saving":
      return "Saving...";
    case "rendering":
      return "Saving...";
    case "inspecting":
      return "Preview Ready";
    case "complete":
      return "Preview Ready";
    case "paused":
      return "Paused";
  }
}

/**
 * Maps a normalized progress fraction inside [typingStartSec .. typingEndSec]
 * through the video's measured keyboard-motion typing curve when present.
 */
function sampleTypingCurve(
  fraction: number,
  curve?: readonly number[]
): number {
  const clamped = Math.max(0, Math.min(1, fraction));
  if (!curve || curve.length < 2) return clamped;

  const scaled = clamped * (curve.length - 1);
  const low = Math.floor(scaled);
  const high = Math.min(curve.length - 1, low + 1);
  const t = scaled - low;
  return curve[low] + (curve[high] - curve[low]) * t;
}

/**
 * Deterministic timeline mapping derived STRICTLY from the displayed robot frame index:
 *   time = displayedFrameIndex / sourceFPS
 *
 * Guarantees code typing, auto-save validation, and preview reveal never drift
 * ahead of the rendered robot animation frame.
 */
export function computeTimelineSnapshot(
  displayedFrameIndex: number,
  manifest: RobotAnimationManifest,
  isPaused: boolean
): TimelineSnapshot {
  const lastIndex = Math.max(0, manifest.frameCount - 1);
  const frameIndex = Math.max(0, Math.min(lastIndex, Math.floor(displayedFrameIndex)));
  const timeSec = frameIndex / manifest.fps;

  const rawPhase = getPhaseAtTime(timeSec, manifest.timeline);
  const phase: RobotTimelinePhase = isPaused ? "paused" : rawPhase;

  const typingSpan = Math.max(
    0.001,
    manifest.timeline.typingEndSec - manifest.timeline.typingStartSec
  );

  let linearFraction = 0;
  if (timeSec >= manifest.timeline.typingEndSec) {
    linearFraction = 1;
  } else if (timeSec > manifest.timeline.typingStartSec) {
    linearFraction = (timeSec - manifest.timeline.typingStartSec) / typingSpan;
  }

  const easedFraction = sampleTypingCurve(linearFraction, manifest.typingCurve);
  const charCount =
    timeSec >= manifest.timeline.typingEndSec
      ? TOTAL_HTML_CHARS
      : Math.round(easedFraction * TOTAL_HTML_CHARS);

  const typedHtml = FULL_HTML_SOURCE.slice(0, charCount);
  const shouldPreparePreview = timeSec >= manifest.timeline.typingEndSec;
  const validation = shouldPreparePreview
    ? validateDemoSource(FULL_HTML_SOURCE, FULL_CSS_SOURCE)
    : { valid: false };

  const showOutputOnLaptop =
    validation.valid &&
    (rawPhase === "rendering" ||
      rawPhase === "inspecting" ||
      rawPhase === "complete");

  const progress = Math.min(
    100,
    Math.max(0, Math.round((frameIndex / Math.max(1, lastIndex)) * 100))
  );

  return {
    frameIndex,
    timeSec,
    phase,
    rawPhase,
    statusMessage: getStatusMessage(phase),
    progress,
    typedHtml,
    fullCss: FULL_CSS_SOURCE,
    activeCode: typedHtml,
    activeLanguage: "html",
    activeFileLabel: "index.html",
    previewHtml: shouldPreparePreview && validation.valid
      ? FULL_HTML_SOURCE
      : INITIAL_PREVIEW_SNAPSHOT.html,
    previewCss: shouldPreparePreview && validation.valid
      ? FULL_CSS_SOURCE
      : INITIAL_PREVIEW_SNAPSHOT.css,
    isSourceValid: validation.valid,
    validationError: shouldPreparePreview && !validation.valid
      ? (validation.reason ?? "Preview validation failed.")
      : null,
    shouldPreparePreview,
    showOutputOnLaptop,
    isTypingCursorVisible: rawPhase === "ready" || rawPhase === "typing",
    charCount,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Linearly interpolates the 4 normalized laptop display corners across
 * measured video keyframes. When only one stationary keyframe exists, returns it directly.
 */
export function interpolateScreenQuad(
  frameIndex: number,
  keyframes: readonly ScreenKeyframe[]
): ScreenQuad {
  if (keyframes.length === 0) {
    return {
      topLeft: { x: 0.703544, y: 0.332218 },
      topRight: { x: 0.84387, y: 0.311185 },
      bottomRight: { x: 0.774425, y: 0.539675 },
      bottomLeft: { x: 0.652299, y: 0.504302 },
    };
  }

  if (keyframes.length === 1 || frameIndex <= keyframes[0].frameIndex) {
    return keyframes[0];
  }

  const last = keyframes[keyframes.length - 1];
  if (frameIndex >= last.frameIndex) {
    return last;
  }

  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (frameIndex >= a.frameIndex && frameIndex <= b.frameIndex) {
      const span = Math.max(1, b.frameIndex - a.frameIndex);
      const t = (frameIndex - a.frameIndex) / span;
      return {
        topLeft: {
          x: lerp(a.topLeft.x, b.topLeft.x, t),
          y: lerp(a.topLeft.y, b.topLeft.y, t),
        },
        topRight: {
          x: lerp(a.topRight.x, b.topRight.x, t),
          y: lerp(a.topRight.y, b.topRight.y, t),
        },
        bottomRight: {
          x: lerp(a.bottomRight.x, b.bottomRight.x, t),
          y: lerp(a.bottomRight.y, b.bottomRight.y, t),
        },
        bottomLeft: {
          x: lerp(a.bottomLeft.x, b.bottomLeft.x, t),
          y: lerp(a.bottomLeft.y, b.bottomLeft.y, t),
        },
      };
    }
  }

  return last;
}

export function buildFrameUrl(
  manifest: RobotAnimationManifest,
  zeroBasedIndex: number,
  useMobileVariant: boolean
): string {
  const indexValue = zeroBasedIndex + (manifest.indexStart ?? 0);
  const padded = String(indexValue).padStart(4, "0");
  const pattern = useMobileVariant ? manifest.mobilePattern : manifest.pattern;
  return pattern.replace("{index}", padded);
}

export function buildOcclusionUrl(
  manifest: RobotAnimationManifest,
  zeroBasedIndex: number
): string | null {
  const occ = manifest.occlusion;
  if (!occ || !occ.frames.includes(zeroBasedIndex)) return null;
  const padded = String(zeroBasedIndex).padStart(4, "0");
  return occ.pattern.replace("{index}", padded);
}
