"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { CodeEditor } from "@/components/hero/code-editor";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;
import { buildPreviewSrcDoc } from "@/data/coding-demo";
import type {
  CodeLanguage,
  RobotTimelinePhase,
  ScreenQuad,
} from "@/types/coding.types";

export const DEFAULT_VIRTUAL_WIDTH = 260;
export const DEFAULT_VIRTUAL_HEIGHT = 320;

interface LaptopScreenProps {
  overlayRef?: React.RefObject<HTMLDivElement | null>;
  quad: ScreenQuad;
  containerWidth: number;
  containerHeight: number;
  virtualWidth?: number;
  virtualHeight?: number;
  code: string;
  language: CodeLanguage;
  fileLabel: string;
  phase: RobotTimelinePhase;
  rawPhase: RobotTimelinePhase;
  progress: number;
  previewHtml: string;
  previewCss: string;
  shouldPreparePreview: boolean;
  isSourceValid: boolean;
  validationError: string | null;
  showOutput: boolean;
  showCursor: boolean;
}

/**
 * Solves an 8x8 linear system Ax = b via Gaussian elimination with partial pivoting
 * to compute the exact 4-point projective homography mapping a virtual rectangle
 * onto the 4 calibrated inner bezel corners of the laptop display.
 */
export function solveScreenHomography(
  quad: ScreenQuad,
  containerWidth: number,
  containerHeight: number,
  virtualWidth = DEFAULT_VIRTUAL_WIDTH,
  virtualHeight = DEFAULT_VIRTUAL_HEIGHT
): string | null {
  if (containerWidth <= 0 || containerHeight <= 0) return null;

  const src: [number, number][] = [
    [0, 0],
    [virtualWidth, 0],
    [virtualWidth, virtualHeight],
    [0, virtualHeight],
  ];

  const dst: [number, number][] = [
    [quad.topLeft.x * containerWidth, quad.topLeft.y * containerHeight],
    [quad.topRight.x * containerWidth, quad.topRight.y * containerHeight],
    [quad.bottomRight.x * containerWidth, quad.bottomRight.y * containerHeight],
    [quad.bottomLeft.x * containerWidth, quad.bottomLeft.y * containerHeight],
  ];

  const matrix: number[][] = [];
  const rhs: number[] = [];

  for (let i = 0; i < 4; i += 1) {
    const [sx, sy] = src[i];
    const [dx, dy] = dst[i];
    matrix.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
    rhs.push(dx);
    matrix.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
    rhs.push(dy);
  }

  const n = 8;
  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxVal = Math.abs(matrix[col][col]);
    for (let row = col + 1; row < n; row += 1) {
      const val = Math.abs(matrix[row][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = row;
      }
    }

    if (maxVal < 1e-10) return null;

    if (pivotRow !== col) {
      [matrix[col], matrix[pivotRow]] = [matrix[pivotRow], matrix[col]];
      [rhs[col], rhs[pivotRow]] = [rhs[pivotRow], rhs[col]];
    }

    const pivot = matrix[col][col];
    for (let j = col; j < n; j += 1) {
      matrix[col][j] /= pivot;
    }
    rhs[col] /= pivot;

    for (let row = 0; row < n; row += 1) {
      if (row === col) continue;
      const factor = matrix[row][col];
      for (let j = col; j < n; j += 1) {
        matrix[row][j] -= factor * matrix[col][j];
      }
      rhs[row] -= factor * rhs[col];
    }
  }

  const [h00, h01, h02, h10, h11, h12, h20, h21] = rhs;
  return `matrix3d(${h00}, ${h10}, 0, ${h20}, ${h01}, ${h11}, 0, ${h21}, 0, 0, 1, 0, ${h02}, ${h12}, 0, 1)`;
}

type PreviewLoadStatus = "loading" | "ready" | "error";

interface SandboxedPreviewFrameProps {
  srcDoc: string;
  reveal: boolean;
  theme: "dark" | "light";
  onStatusChange: (status: PreviewLoadStatus) => void;
}

/**
 * Isolated mounted preview instance. Owns its own load state so unmounting
 * on Replay automatically resets readiness and cleans up all event listeners.
 */
function SandboxedPreviewFrame({
  srcDoc,
  reveal,
  theme,
  onStatusChange,
}: SandboxedPreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const settledRef = useRef(false);
  const hasLoadedOnceRef = useRef(false);
  const [localStatus, setLocalStatus] = useState<PreviewLoadStatus>("loading");

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    settledRef.current = false;
    if (!hasLoadedOnceRef.current) {
      onStatusChange("loading");
    }

    const markReady = () => {
      if (settledRef.current) return;
      settledRef.current = true;
      hasLoadedOnceRef.current = true;
      setLocalStatus("ready");
      onStatusChange("ready");
    };

    const markError = () => {
      if (settledRef.current) return;
      settledRef.current = true;
      setLocalStatus("error");
      onStatusChange("error");
    };

    iframe.addEventListener("load", markReady);
    iframe.addEventListener("error", markError);

    // Timeout guard: never silently fake success if iframe load never fires
    const failTimer = window.setTimeout(markError, 3500);

    return () => {
      iframe.removeEventListener("load", markReady);
      iframe.removeEventListener("error", markError);
      window.clearTimeout(failTimer);
    };
  }, [onStatusChange, srcDoc]);

  const showFrame = reveal && localStatus === "ready";
  const frameBgClass = theme === "light" ? "bg-[#f8fafc]" : "bg-[#070b18]";

  return (
    <div
      className={`absolute inset-0 z-[2] overflow-hidden ${frameBgClass} transition-opacity duration-300 ${
        showFrame ? "opacity-100" : "opacity-0"
      }`}
    >
      <iframe
        ref={iframeRef}
        title="Laptop rendered output"
        sandbox=""
        srcDoc={srcDoc}
        tabIndex={-1}
        onLoad={() => {
          if (!settledRef.current) {
            settledRef.current = true;
            hasLoadedOnceRef.current = true;
            setLocalStatus("ready");
            onStatusChange("ready");
          }
        }}
        onError={() => {
          if (!settledRef.current) {
            settledRef.current = true;
            setLocalStatus("error");
            onStatusChange("error");
          }
        }}
        className={`block h-full w-full border-0 ${frameBgClass}`}
      />
    </div>
  );
}

export function LaptopScreen({
  overlayRef,
  quad,
  containerWidth,
  containerHeight,
  virtualWidth = DEFAULT_VIRTUAL_WIDTH,
  virtualHeight = DEFAULT_VIRTUAL_HEIGHT,
  code,
  language,
  fileLabel,
  phase,
  rawPhase,
  previewHtml,
  previewCss,
  shouldPreparePreview,
  isSourceValid,
  validationError,
  showOutput,
  showCursor,
}: LaptopScreenProps) {
  const editorScrollRef = useRef<HTMLDivElement>(null);
  const [iframeStatus, setIframeStatus] = useState<PreviewLoadStatus>("loading");
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const demoTheme: "dark" | "light" =
    mounted && resolvedTheme === "light" ? "light" : "dark";

  const transform = useMemo(
    () =>
      solveScreenHomography(
        quad,
        containerWidth,
        containerHeight,
        virtualWidth,
        virtualHeight
      ),
    [containerHeight, containerWidth, quad, virtualHeight, virtualWidth]
  );

  // Auto-scroll editor viewport to keep active typing line visible
  useEffect(() => {
    const el = editorScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [code]);

  // Only build the iframe document once typing completes and source validates
  const srcDoc = useMemo(() => {
    if (!shouldPreparePreview || !isSourceValid) return null;
    return buildPreviewSrcDoc(previewHtml, previewCss, demoTheme);
  }, [demoTheme, isSourceValid, previewCss, previewHtml, shouldPreparePreview]);

  const handleStatusChange = useCallback((status: PreviewLoadStatus) => {
    setIframeStatus(status);
  }, []);

  const effectiveStatus: PreviewLoadStatus = srcDoc ? iframeStatus : "loading";
  const isPreviewReady = srcDoc !== null && effectiveStatus === "ready";
  const hasPreviewFailure =
    shouldPreparePreview &&
    (Boolean(validationError) || effectiveStatus === "error");
  const displayLivePreview = showOutput && isPreviewReady && !hasPreviewFailure;

  if (!transform) return null;

  const statusText = hasPreviewFailure
    ? "error"
    : displayLivePreview
      ? "ready"
      : rawPhase === "saving" || rawPhase === "rendering"
        ? "saving…"
        : phase === "paused"
          ? "paused"
          : "coding";

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 overflow-hidden bg-[#0c1120] text-slate-100"
      style={{
        width: `${virtualWidth}px`,
        height: `${virtualHeight}px`,
        transformOrigin: "0 0",
        transform,
        borderRadius: "2px",
        // Recessed LCD seam blends naturally inside the dark matte laptop bezel
        boxShadow:
          "inset 0 0 0 1px rgba(10, 12, 18, 0.9), inset 0 0 16px rgba(0, 0, 0, 0.36)",
      }}
    >
      {/* Subtle angled matte glass sheen matching ambient room lighting */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-br from-white/[0.05] via-transparent to-black/[0.1]" />

      {/* Minimal laptop screen top bar */}
      <div className="relative z-10 flex h-8 items-center justify-between border-b border-slate-700/60 bg-[#141a2b] px-3">
        <span className="font-mono text-[11px] font-medium text-slate-200">
          {displayLivePreview ? "preview" : fileLabel}
        </span>
        <span
          className={`font-mono text-[10px] font-medium ${
            hasPreviewFailure
              ? "text-rose-300"
              : displayLivePreview
                ? "text-emerald-300"
                : rawPhase === "saving" || rawPhase === "rendering"
                  ? "text-sky-300"
                  : "text-indigo-300"
          }`}
        >
          {statusText}
        </span>
      </div>

      {/* Main viewport: editor -> auto-save & validate -> live rendered NOVA. webpage */}
      <div className="relative h-[calc(100%-2rem)] w-full overflow-hidden">
        {/* Layer A: Code Editor */}
        <div
          ref={editorScrollRef}
          className={`absolute inset-0 z-[1] overflow-hidden px-3 py-3 transition-opacity duration-300 ${
            displayLivePreview ? "opacity-0" : "opacity-100"
          }`}
        >
          <CodeEditor
            code={code}
            language={language}
            showCursor={showCursor}
            compact
          />
        </div>

        {/* Minimal auto-save / preparing indicator */}
        {(rawPhase === "saving" ||
          (showOutput && !isPreviewReady && !hasPreviewFailure)) && (
          <div className="absolute inset-x-0 bottom-3 z-[3] flex justify-center px-3">
            <span className="rounded bg-[#0b1123]/92 px-2.5 py-1 font-mono text-[10px] font-medium text-sky-200 ring-1 ring-sky-400/35">
              Saving…
            </span>
          </div>
        )}

        {/* Minimal failure state keeps code editor visible instead of fabricating output */}
        {hasPreviewFailure && (
          <div className="absolute inset-x-0 bottom-3 z-[3] flex justify-center px-3">
            <span className="rounded bg-[#2b1218]/95 px-2.5 py-1 font-mono text-[10px] font-medium text-rose-200 ring-1 ring-rose-400/40">
              {validationError ?? "Preview failed to load"}
            </span>
          </div>
        )}

        {/* Layer B: Genuine sandboxed browser-rendered HTML + CSS landing page */}
        {srcDoc && (
          <SandboxedPreviewFrame
            srcDoc={srcDoc}
            reveal={showOutput && !hasPreviewFailure}
            theme={demoTheme}
            onStatusChange={handleStatusChange}
          />
        )}
      </div>
    </div>
  );
}
