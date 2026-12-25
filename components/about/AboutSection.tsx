"use client";

import "@/styles/about-book.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { aboutBookConfig, type BookPageData } from "@/config/about-book.config";
import { enhancementFlags } from "@/config/enhancements.config";
import { BookNavigation } from "@/components/about/BookNavigation";
import { InteractiveBook } from "@/components/about/InteractiveBook";
import { InteractivePhone } from "@/components/about/InteractivePhone";
import { MobileDeskBook } from "@/components/about/MobileDeskBook";
import { QuickAboutIntro } from "@/components/about/QuickAboutIntro";
import { useBookStateMachine } from "@/hooks/useBookStateMachine";
import { useReadingPreferences } from "@/hooks/useReadingPreferences";

/**
 * Isolated About section featuring unified display/body typography and a
 * closed-to-open scroll-triggered 3D physical book resting on the wooden desk.
 */
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const deskStageRef = useRef<HTMLDivElement>(null);

  const [isDesktopViewport, setIsDesktopViewport] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { spreads } = aboutBookConfig;
  const allPages: BookPageData[] = useMemo(
    () => spreads.flatMap((spread) => [spread.leftPage, spread.rightPage]),
    [spreads]
  );

  const {
    committedIndex,
    targetIndex,
    lifecycle,
    isReducedMotion,
    goToIndex,
    completeActiveAnimation,
  } = useBookStateMachine({
    sectionRef,
    itemCount: spreads.length,
    enabled: isDesktopViewport,
    initialCommittedIndex: -1,
  });

  const { prefs, hydrated, setLastBookChapter } = useReadingPreferences(
    enhancementFlags.readingPreferencesPersistence
  );

  // Persist last committed open spread without ever auto-opening or auto-scrolling
  useEffect(() => {
    if (committedIndex >= 0 && lifecycle === "open") {
      setLastBookChapter(committedIndex);
    }
  }, [committedIndex, lifecycle, setLastBookChapter]);

  const savedDesktopSpread =
    hydrated &&
    prefs.lastBookChapter !== null &&
    prefs.lastBookChapter > 0 &&
    prefs.lastBookChapter < spreads.length
      ? prefs.lastBookChapter
      : null;

  const isSticky3DActive = isDesktopViewport && !isReducedMotion;
  const isClosed = lifecycle === "closed";

  const instructionText = isReducedMotion
    ? isClosed
      ? "Click Next to open the book."
      : aboutBookConfig.reducedMotionInstruction
    : isClosed
      ? "Scroll to open the book."
      : aboutBookConfig.scrollInstruction;

  return (
    <section
      id={aboutBookConfig.id}
      ref={sectionRef}
      aria-labelledby={
        isDesktopViewport ? "about-heading" : "about-heading-mobile"
      }
      className={`relative w-full bg-background text-foreground ${
        isSticky3DActive ? "lg:h-[320svh]" : ""
      }`}
    >
      {/* Mobile & Tablet Portrait (< 1024px): Closed-to-open single-page desk book */}
      <div className="lg:hidden">
        <MobileDeskBook pages={allPages} />
      </div>

      {/* Desktop (>= 1024px): Closed-to-open double-page 3D book resting on the desk */}
      <div
        ref={deskStageRef}
        className={`relative hidden w-full overflow-x-clip lg:block ${
          isSticky3DActive ? "lg:sticky lg:top-0 lg:min-h-[100svh]" : ""
        }`}
      >
        <div
          aria-hidden="true"
          className="about-desk-bg pointer-events-none absolute inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="about-desk-scrim pointer-events-none absolute inset-0 z-10 hidden dark:block"
        />
        {/* Pixel-exact seam blend: stretched 1px top strip of My Work bg + dark scrim */}
        <div
          aria-hidden="true"
          className="about-edge-blend pointer-events-none absolute inset-x-0 bottom-0 z-[15] overflow-hidden"
        >
          <div className="about-edge-blend-strip" />
          <div className="about-edge-blend-scrim hidden dark:block" />
        </div>

        <div
          className={`relative z-20 mx-auto flex max-w-[1440px] flex-col justify-center px-4 py-16 sm:px-6 sm:py-20 lg:static lg:px-12 ${
            isSticky3DActive ? "lg:min-h-[100svh] lg:py-10" : "lg:py-20"
          }`}
        >
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:gap-8">
            {/* Left Area: Visible editorial serif heading, dynamic instruction & committed counter */}
            <div className="relative z-20 flex flex-col items-start">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-[1.5px] w-8 bg-accent" />
                <p className="about-font-body text-base font-medium text-foreground/90 sm:text-lg">
                  {aboutBookConfig.identifier}
                </p>
              </div>

              <h2
                id="about-heading"
                className="about-font-display mt-4 text-[clamp(2.5rem,5vw,4rem)] font-black leading-[1.03] tracking-[-0.028em] text-foreground"
              >
                <span className="block">{aboutBookConfig.headingLine1}</span>
                <span className="block">
                  <span>{aboutBookConfig.headingPrefix}</span>
                  <span className="text-accent">
                    {aboutBookConfig.headingAccent}
                  </span>
                </span>
              </h2>

              <div className="mt-7 flex flex-col items-start gap-2.5">
                <p className="about-font-body text-base text-foreground/80 sm:text-lg">
                  {instructionText}
                </p>
                {isSticky3DActive && (
                  <ArrowDown
                    aria-hidden="true"
                    className="h-5 w-5 text-accent"
                    strokeWidth={1.6}
                  />
                )}
              </div>

              {enhancementFlags.quickAboutIntroduction && (
                <QuickAboutIntro />
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <BookNavigation
                  currentIndex={committedIndex}
                  totalCount={spreads.length}
                  labelPrefix="spread"
                  onPrevious={() => goToIndex(committedIndex - 1)}
                  onNext={() => goToIndex(committedIndex + 1)}
                />
                {enhancementFlags.readingPreferencesPersistence &&
                  isClosed &&
                  savedDesktopSpread !== null && (
                    <button
                      type="button"
                      onClick={() => goToIndex(savedDesktopSpread)}
                      className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-border bg-surface/90 px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft"
                    >
                      Resume {String(savedDesktopSpread + 1).padStart(2, "0")} /{" "}
                      {String(spreads.length).padStart(2, "0")}
                    </button>
                  )}
              </div>
            </div>

            {/* Right Area: Closed-to-open double-page book anchored to wooden desk */}
            <div className="w-full lg:static">
              <InteractiveBook
                spreads={spreads}
                bookmarks={aboutBookConfig.bookmarks}
                committedIndex={committedIndex}
                targetIndex={targetIndex}
                lifecycle={lifecycle}
                deskStageRef={deskStageRef}
                onSelectBookmark={(spreadIdx) => goToIndex(spreadIdx)}
                onAnimationComplete={completeActiveAnimation}
              />
            </div>
          </div>
        </div>

        {/* Live social profile rendered directly inside the desk smartphone display */}
        <InteractivePhone deskStageRef={deskStageRef} />
      </div>
    </section>
  );
}
