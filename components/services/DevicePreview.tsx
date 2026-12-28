"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Layers,
  Maximize2,
  Monitor,
  Pause,
  Play,
  X,
} from "lucide-react";
import type { ServiceDefinition } from "@/config/services.config";
import {
  useBlueprintStudioController,
  type StudioViewMode,
} from "@/hooks/useBlueprintStudioController";
import { BlueprintCanvas } from "@/components/services/BlueprintCanvas";
import { ProjectWireframeView } from "@/components/services/ProjectWireframeView";
import { ProjectTechStackView } from "@/components/services/ProjectTechStackView";
import {
  DesktopProductPreview,
  PhoneProductPreview,
} from "@/components/services/ProjectProductPreview";

interface DevicePreviewProps {
  readonly service: ServiceDefinition;
  readonly compact?: boolean;
  readonly isPaused?: boolean;
}

const MONITOR_CANVAS_W = 640;
const MONITOR_CANVAS_H = 400;
const PHONE_CANVAS_W = 220;
const PHONE_CANVAS_H = 415;

const MODE_OPTIONS: readonly {
  readonly id: StudioViewMode;
  readonly label: string;
}[] = [
  { id: "blueprint", label: "Blueprint" },
  { id: "wireframe", label: "Wireframe" },
  { id: "ui", label: "Live Preview" },
  { id: "stack", label: "Tech Stack" },
];

function useCanvasScale(
  ref: React.RefObject<HTMLDivElement | null>,
  logicalWidth: number
): number {
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / logicalWidth);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [logicalWidth, ref]);

  return scale;
}

/**
 * Interactive Project Blueprint Studio housed strictly inside the right-side
 * monitor and smartphone frames. Zero changes to left-side Services content.
 */
export function DevicePreview({
  service,
  compact = false,
  isPaused = false,
}: DevicePreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const monitorScreenRef = useRef<HTMLDivElement>(null);
  const phoneScreenRef = useRef<HTMLDivElement>(null);
  const desktopScrollRef = useRef<HTMLDivElement>(null);
  const expandedScrollRef = useRef<HTMLDivElement>(null);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const closeExpandedRef = useRef<HTMLButtonElement>(null);

  const [isExpanded, setIsExpanded] = useState(false);

  const studio = useBlueprintStudioController({
    serviceId: service.id,
    containerRef: rootRef,
    scrollRef: isExpanded ? expandedScrollRef : desktopScrollRef,
    isPausedExternally: isPaused,
  });

  const monitorScale = useCanvasScale(monitorScreenRef, MONITOR_CANVAS_W);
  const phoneScale = useCanvasScale(phoneScreenRef, PHONE_CANVAS_W);
  const { activeProject, viewMode } = studio;

  // Accessible Escape & focus management for expanded fullscreen preview
  useEffect(() => {
    if (!isExpanded) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeExpandedRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsExpanded(false);
        requestAnimationFrame(() => expandButtonRef.current?.focus());
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isExpanded]);

  const closeExpanded = () => {
    setIsExpanded(false);
    requestAnimationFrame(() => expandButtonRef.current?.focus());
  };

  const phoneMode: "blueprint" | "wireframe" | "ui" =
    viewMode === "stack" ? "ui" : viewMode;

  return (
    <>
      <div
        ref={rootRef}
        className={`relative flex items-end justify-center ${
          compact ? "gap-3 sm:gap-5" : "w-full gap-4 lg:gap-5"
        }`}
        aria-label={`${service.title} project blueprint studio: ${activeProject.name} (${viewMode})`}
      >
        {/* Desktop Monitor — Precision anodized graphite & brushed aluminum chassis */}
        <div
          className={`relative flex flex-col items-center ${
            compact ? "w-[74%] max-w-[400px]" : "w-[80%]"
          }`}
        >
          {/* Grounded tabletop contact shadow */}
          <div
            aria-hidden="true"
            className="services-device-shadow pointer-events-none absolute -bottom-2 left-[14%] right-[14%] h-4"
          />

          {/* Metallic display housing with warm pendant-lamp top highlight */}
          <div className="relative z-10 w-full rounded-[8px] border border-white/18 bg-gradient-to-b from-[#343b4c] via-[#171b26] to-[#0c0f16] p-[3px] shadow-[inset_0_1px_0_rgba(255,232,196,0.34),0_20px_36px_-18px_rgba(0,0,0,0.78)]">
            {/* Subtle top camera pinhole */}
            <span
              aria-hidden="true"
              className="mx-auto mb-[2px] block h-[2px] w-[2px] rounded-full bg-white/35"
            />

            {/* Tightly aligned inner screen aperture */}
            <div
              ref={monitorScreenRef}
              className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-black/80 bg-[#081326]"
            >
              <div
                className="absolute left-0 top-0 origin-top-left"
                style={{
                  width: `${MONITOR_CANVAS_W}px`,
                  height: `${MONITOR_CANVAS_H}px`,
                  transform: `scale(${monitorScale})`,
                }}
                aria-hidden="true"
              >
                {viewMode === "blueprint" && (
                  <BlueprintCanvas
                    key={`bp-${activeProject.id}`}
                    project={activeProject}
                  />
                )}
                {viewMode === "wireframe" && (
                  <ProjectWireframeView
                    key={`wf-${activeProject.id}`}
                    project={activeProject}
                  />
                )}
                {viewMode === "ui" && (
                  <DesktopProductPreview
                    key={`ui-${activeProject.id}`}
                    project={activeProject}
                    scrollRef={desktopScrollRef}
                    onManualScroll={studio.notifyManualScroll}
                  />
                )}
                {viewMode === "stack" && (
                  <ProjectTechStackView
                    key={`st-${activeProject.id}`}
                    project={activeProject}
                  />
                )}
              </div>

              {/* Controlled diagonal glass reflection + warm overhead sheen */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,244,226,0.08)_0%,rgba(255,255,255,0.02)_26%,transparent_48%)]"
              />
            </div>

            {/* Ultra-slim anodized chin integrating minimal studio controls */}
            <div className="mt-[2px] flex h-[16px] items-center justify-between rounded-b-[5px] bg-gradient-to-b from-[#252a38] to-[#141822] px-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous project blueprint"
                  onClick={studio.prevProject}
                  className="inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded text-white/75 transition-colors hover:text-white focus-visible:outline-1 focus-visible:outline-indigo-300"
                >
                  <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next project blueprint"
                  onClick={studio.nextProject}
                  className="inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded text-white/75 transition-colors hover:text-white focus-visible:outline-1 focus-visible:outline-indigo-300"
                >
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              {/* Stage indicator dots */}
              <div
                className="flex items-center gap-1"
                aria-hidden="true"
                title={`${activeProject.name} — ${viewMode}`}
              >
                {MODE_OPTIONS.map((m) => (
                  <span
                    key={m.id}
                    className={`h-1.5 rounded-full transition-all ${
                      viewMode === m.id
                        ? "w-3 bg-cyan-300"
                        : "w-1.5 bg-white/25"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label={
                    viewMode === "blueprint"
                      ? "Switch to UI preview"
                      : viewMode === "ui"
                      ? "Switch to technology stack"
                      : "Switch to blueprint"
                  }
                  onClick={() => {
                    if (viewMode === "blueprint") studio.setViewMode("ui");
                    else if (viewMode === "ui") studio.setViewMode("stack");
                    else studio.setViewMode("blueprint");
                  }}
                  className="inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded text-white/75 transition-colors hover:text-white focus-visible:outline-1 focus-visible:outline-indigo-300"
                >
                  {viewMode === "blueprint" ? (
                    <Monitor className="h-2.5 w-2.5" aria-hidden="true" />
                  ) : viewMode === "ui" ? (
                    <Layers className="h-2.5 w-2.5" aria-hidden="true" />
                  ) : (
                    <GitBranch className="h-2.5 w-2.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label={
                    studio.isPausedByUser
                      ? "Resume blueprint studio"
                      : "Pause blueprint studio"
                  }
                  onClick={studio.togglePlayPause}
                  className="inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded text-white/75 transition-colors hover:text-white focus-visible:outline-1 focus-visible:outline-indigo-300"
                >
                  {studio.isPausedByUser || !studio.isPlaying ? (
                    <Play className="h-2.5 w-2.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-2.5 w-2.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  ref={expandButtonRef}
                  type="button"
                  aria-label="Expand interactive project blueprint studio"
                  onClick={() => setIsExpanded(true)}
                  className="inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded text-white/75 transition-colors hover:text-white focus-visible:outline-1 focus-visible:outline-indigo-300"
                >
                  <Maximize2 className="h-2.5 w-2.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Brushed aluminum tapered stand stem */}
          <div
            aria-hidden="true"
            className="relative z-0 h-[19px] w-[15%] bg-gradient-to-r from-[#5a606e] via-[#c7ccd6] to-[#4e5462] shadow-[inset_0_2px_3px_rgba(0,0,0,0.42)]"
          />
          {/* Flat precision beveled aluminum base resting on the wood */}
          <div
            aria-hidden="true"
            className="relative z-10 h-[5px] w-[32%] rounded-[2px] border-t border-white/60 bg-gradient-to-b from-[#d4d8e0] via-[#9ea5b2] to-[#4d5360] shadow-[0_6px_12px_-3px_rgba(12,6,2,0.72)]"
          />
        </div>

        {/* Realistic Companion Smartphone on Physical Metal Desk Stand (reuses about-smartphone-stand.webp) */}
        <div
          className={`relative z-20 shrink-0 ${
            compact ? "w-[22%] max-w-[106px]" : "w-[20%] max-w-[122px]"
          }`}
          style={{ aspectRatio: "520 / 1013" }}
        >
          {/* Grounded contact shadow beneath the aluminum stand base */}
          <div
            aria-hidden="true"
            className="services-device-shadow pointer-events-none absolute -bottom-1 left-[4%] right-[4%] h-3.5"
          />

          {/* Reused real transparent smartphone + metal desk stand asset */}
          <Image
            src="/images/about/about-smartphone-stand.webp"
            alt="Smartphone on metallic desk stand"
            width={520}
            height={1013}
            loading="lazy"
            sizes="(max-width: 1023px) 22vw, 10vw"
            className="pointer-events-none relative z-10 h-full w-full select-none object-contain drop-shadow-[0_12px_18px_rgba(12,6,2,0.48)]"
          />

          {/* Live synchronized HTML display clipped cleanly inside the PNG screen aperture */}
          <div
            ref={phoneScreenRef}
            className="absolute z-20 overflow-hidden rounded-[12%] bg-[#0b1020]"
            style={{
              left: "10.2%",
              right: "10.2%",
              top: "1.6%",
              bottom: "17.4%",
            }}
          >
            <div
              className="pointer-events-none absolute left-0 top-0 origin-top-left"
              style={{
                width: `${PHONE_CANVAS_W}px`,
                height: `${PHONE_CANVAS_H}px`,
                transform: `scale(${phoneScale})`,
              }}
              aria-hidden="true"
            >
              <PhoneProductPreview
                project={activeProject}
                scrollProgress={studio.scrollProgress}
                viewMode={phoneMode}
              />
            </div>

            {/* Subtle glass reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,244,226,0.08)_0%,rgba(255,255,255,0.02)_26%,transparent_48%)]"
            />
          </div>
        </div>
      </div>

      {/* Expanded Interactive Blueprint Studio Modal */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6"
          onClick={closeExpanded}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="blueprint-expanded-title"
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#091224] text-slate-100 shadow-2xl"
          >
            {/* Header bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d1830] px-4 py-3 sm:px-5">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-300">
                  {service.title} · {studio.projectIndex + 1} /{" "}
                  {studio.projects.length}
                </p>
                <h3
                  id="blueprint-expanded-title"
                  className="font-display text-lg font-black text-white"
                >
                  {activeProject.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={studio.prevProject}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/8 text-white hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={studio.nextProject}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/8 text-white hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={
                    studio.isPausedByUser
                      ? "Resume auto playback"
                      : "Pause auto playback"
                  }
                  onClick={studio.togglePlayPause}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/8 text-white hover:bg-white/15"
                >
                  {studio.isPausedByUser ? (
                    <Play className="h-4 w-4" />
                  ) : (
                    <Pause className="h-4 w-4" />
                  )}
                </button>
                <button
                  ref={closeExpandedRef}
                  type="button"
                  aria-label="Close expanded studio preview"
                  onClick={closeExpanded}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/8 text-white hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 4-mode selector tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#0b1529] px-4 py-2 sm:px-5">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => studio.setViewMode(opt.id)}
                  aria-pressed={viewMode === opt.id}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    viewMode === opt.id
                      ? "bg-indigo-500 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Interactive content area */}
            <div className="h-[min(480px,calc(100dvh-12rem))] min-h-[300px] w-full overflow-hidden">
              {viewMode === "blueprint" && (
                <BlueprintCanvas
                  key={`exp-bp-${activeProject.id}`}
                  project={activeProject}
                  interactive
                />
              )}
              {viewMode === "wireframe" && (
                <ProjectWireframeView
                  key={`exp-wf-${activeProject.id}`}
                  project={activeProject}
                />
              )}
              {viewMode === "ui" && (
                <DesktopProductPreview
                  key={`exp-ui-${activeProject.id}`}
                  project={activeProject}
                  scrollRef={expandedScrollRef}
                  onManualScroll={studio.notifyManualScroll}
                />
              )}
              {viewMode === "stack" && (
                <ProjectTechStackView
                  key={`exp-st-${activeProject.id}`}
                  project={activeProject}
                  interactive
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
