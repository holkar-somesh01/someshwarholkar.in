"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { portfolioConfig } from "@/config/portfolio.config";
import { useFrameSequence } from "@/hooks/use-frame-sequence";
import { HeroContent } from "@/components/hero/hero-content";
import { RobotFrameAnimation } from "@/components/hero/robot-frame-animation";
import { InspectDemoDialog } from "@/components/hero/inspect-demo-dialog";
import { InteractiveShelf } from "@/components/navigation-shelf/InteractiveShelf";
import { RoomLightSwitch } from "@/components/theme/RoomLightSwitch";
import type { ShelfAssetAvailability } from "@/types/navigation-shelf.types";

const EMPTY_SHELF_ASSETS: ShelfAssetAvailability = {
  home: false,
  portfolio: false,
  services: false,
  contact: false,
};

interface HeroSectionProps {
  shelfAssets?: ShelfAssetAvailability;
}

export function HeroSection({
  shelfAssets = EMPTY_SHELF_ASSETS,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameCallbackRef = useRef<
    ((frameIndex: number, occlusionImg: HTMLImageElement | null) => void) | null
  >(null);

  const [isInViewport, setIsInViewport] = useState(true);
  const [showContactNotice, setShowContactNotice] = useState(false);

  // Pause background animation when hero is skipped/offscreen using contentvisibilityautostatechange
  // with IntersectionObserver fallback for older browsers.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const supportsContentVisibility =
      typeof document !== "undefined" &&
      "contentVisibility" in document.documentElement.style;

    const onVisibilityChange = (event: Event) => {
      const cvEvent = event as Event & { skipped?: boolean };
      if (typeof cvEvent.skipped === "boolean") {
        setIsInViewport(!cvEvent.skipped);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    if (supportsContentVisibility) {
      el.addEventListener("contentvisibilityautostatechange", onVisibilityChange);
    }
    observer.observe(el);

    return () => {
      if (supportsContentVisibility) {
        el.removeEventListener(
          "contentvisibilityautostatechange",
          onVisibilityChange
        );
      }
      observer.disconnect();
    };
  }, []);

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
  });

  const handleOpenInspectDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const handleStartProjectFallback = useCallback(() => {
    setShowContactNotice((prev) => !prev);
  }, []);

  const snap = sequence.snapshot;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-background"
    >
      {/* Layer 1: Desktop full-hero room background (>= 1024px only; solid theme bg on stacked viewports) */}
      <div
        aria-hidden="true"
        className="hero-room-bg pointer-events-none absolute inset-0 z-0 hidden lg:block"
      />

      {/* Layer 2: Subtle directional readability scrim (desktop dark mode only) */}
      <div
        aria-hidden="true"
        className="hero-room-scrim pointer-events-none absolute inset-0 z-10 hidden dark:lg:block"
      />

      {/* Layers 3–6: Content & robot workspace sharing the exact studio room */}
      <div className="relative z-20 mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-center px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-24 lg:px-12 lg:pb-6 lg:pt-20">
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)] lg:items-end lg:gap-4">
          {/* Layer 6: Zone 1 — Left side hero copy & CTAs (solid theme bg on mobile/tablet) */}
          <div className="relative z-10 lg:self-center lg:pb-12">
            <HeroContent
              onStartProjectFallback={handleStartProjectFallback}
              onViewWork={handleOpenInspectDialog}
              showContactNotice={showContactNotice}
            />
          </div>

          {/* Layers 3, 4, 5: Zone 2 — Grounded shadow, transparent animated robot, perspective-mapped laptop screen */}
          <div className="relative -mx-4 -mb-6 px-4 pb-6 sm:-mx-6 sm:-mb-8 sm:px-6 sm:pb-8 lg:static lg:mx-0 lg:mb-0 lg:w-full lg:px-0 lg:pb-0">
            {/* Stacked-layout room background scoped strictly to the robot container (< 1024px) */}
            <div
              aria-hidden="true"
              className="hero-room-bg-stacked pointer-events-none absolute inset-x-0 -top-7 bottom-0 z-0 lg:hidden"
            />
            <div className="relative z-10">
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
            </div>
          </div>
        </div>
      </div>

      {/* Physical wall-mounted room light switch synchronized with existing theme */}
      <RoomLightSwitch containerRef={sectionRef} />

      {/* Isolated vertical navigation shelf mounted on the right wooden slat board */}
      <InteractiveShelf
        containerRef={sectionRef}
        assetAvailability={shelfAssets}
      />

      {/* Optional accessible expanded code & output modal using the exact same source */}
      <InspectDemoDialog
        dialogRef={dialogRef}
        typedHtml={snap?.typedHtml ?? ""}
        showCursor={snap?.isTypingCursorVisible ?? false}
        isSourceValid={snap?.isSourceValid ?? true}
        showOutput={snap?.showOutputOnLaptop ?? false}
        previewHtml={snap?.previewHtml ?? ""}
        previewCss={snap?.previewCss ?? ""}
      />
    </section>
  );
}
