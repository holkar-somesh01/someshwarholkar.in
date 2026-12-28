"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { aboutBookConfig, type BookPageData } from "@/config/about-book.config";
import { socialProfileConfig } from "@/config/social-profile.config";
import { BookBookmarks } from "@/components/about/BookBookmarks";
import { BookNavigation } from "@/components/about/BookNavigation";
import { BookPage } from "@/components/about/BookPage";
import { ClosedBookCover } from "@/components/about/ClosedBookCover";
import { getConfiguredSocialActions } from "@/components/about/InteractivePhone";
import { useBookStateMachine } from "@/hooks/useBookStateMachine";

interface MobileDeskBookProps {
  pages: readonly BookPageData[];
}

/**
 * Mobile & portrait-tablet (< 1024px) physical single-page book resting on
 * the wooden desk background. Uses the same closed-to-open complete-transition
 * state machine as desktop across all 6 About pages, plus horizontal swipe support.
 */
export function MobileDeskBook({ pages }: MobileDeskBookProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [isStickyEnabled, setIsStickyEnabled] = useState(true);

  useEffect(() => {
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqShort = window.matchMedia("(max-height: 519px)");
    const mqDesktop = window.matchMedia("(min-width: 1024px)");

    const sync = () => {
      setIsStickyEnabled(
        !mqReduced.matches && !mqShort.matches && !mqDesktop.matches
      );
    };

    sync();
    mqReduced.addEventListener("change", sync);
    mqShort.addEventListener("change", sync);
    mqDesktop.addEventListener("change", sync);
    return () => {
      mqReduced.removeEventListener("change", sync);
      mqShort.removeEventListener("change", sync);
      mqDesktop.removeEventListener("change", sync);
    };
  }, []);

  const {
    committedIndex,
    targetIndex,
    lifecycle,
    isReducedMotion,
    goToIndex,
    completeActiveAnimation,
  } = useBookStateMachine({
    sectionRef,
    itemCount: pages.length,
    enabled: isStickyEnabled,
    initialCommittedIndex: -1,
  });

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (touch) {
      swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Ignore vertical scrolls so native touch scrolling is never interfered with
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && committedIndex < pages.length - 1) {
      goToIndex(committedIndex + 1);
    } else if (dx > 0 && committedIndex > -1) {
      goToIndex(committedIndex - 1);
    }
  };

  const safeCommitted = Math.max(0, Math.min(pages.length - 1, committedIndex));
  const safeTarget = Math.max(0, Math.min(pages.length - 1, targetIndex));

  const showOpenPages = lifecycle !== "closed";
  const showClosedCover =
    lifecycle === "closed" ||
    lifecycle === "opening" ||
    lifecycle === "closing";

  const isTurningForward =
    lifecycle === "turning-forward" && safeTarget !== safeCommitted;
  const isTurningBackward =
    lifecycle === "turning-backward" && safeTarget !== safeCommitted;

  // Base full-height page sitting underneath any moving cover/sheet
  const basePageIndex =
    lifecycle === "opening" || lifecycle === "closing"
      ? 0
      : isTurningForward
        ? safeTarget
        : safeCommitted;

  const basePage = pages[basePageIndex] ?? pages[0];
  const movingPage = isTurningForward
    ? pages[safeCommitted]
    : isTurningBackward
      ? pages[safeTarget]
      : null;

  const isClosed = lifecycle === "closed";
  const instructionText = isReducedMotion || !isStickyEnabled
    ? isClosed
      ? "Tap Next to open the book."
      : aboutBookConfig.reducedMotionInstruction
    : isClosed
      ? "Scroll to open the book."
      : aboutBookConfig.scrollInstruction;

  return (
    <div
      ref={sectionRef}
      className={
        isStickyEnabled ? "relative h-[360svh] w-full" : "relative w-full"
      }
    >
      <div
        className={
          isStickyEnabled
            ? "sticky top-0 flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip pb-6 pt-20 sm:pb-8 sm:pt-24"
            : "flex w-full flex-col overflow-x-clip py-14 sm:py-16"
        }
      >
        {/* Zone 1: Clean theme background behind heading & instruction */}
        <div className="relative z-10 px-4 sm:px-8">
          <div className="mx-auto flex w-full max-w-[540px] flex-col items-start">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[1.5px] w-7 bg-accent" />
              <p className="about-font-body text-[15px] font-medium text-foreground/90 sm:text-base">
                {aboutBookConfig.identifier}
              </p>
            </div>

            <h2
              id="about-heading-mobile"
              className="about-font-display mt-2.5 text-[clamp(2rem,8.5vw,3rem)] font-black leading-[1.04] tracking-[-0.025em] text-foreground"
            >
              <span>{aboutBookConfig.headingLine1} </span>
              <span>{aboutBookConfig.headingPrefix}</span>
              <span className="text-accent">
                {aboutBookConfig.headingAccent}
              </span>
            </h2>

            <div className="mt-2.5 flex items-center gap-2">
              <p className="about-font-body text-sm text-foreground/80 sm:text-[15px]">
                {instructionText}
              </p>
              {isStickyEnabled && (
                <ArrowDown
                  aria-hidden="true"
                  className="h-4 w-4 text-accent"
                  strokeWidth={1.6}
                />
              )}
            </div>
          </div>
        </div>

        {/* Zone 2: Wooden desk background scoped strictly around the physical book */}
        <div className="relative mt-4 flex flex-1 items-center justify-center px-4 py-8 sm:mt-6 sm:px-8 sm:py-10">
          <div
            aria-hidden="true"
            className="about-mobile-desk-bg pointer-events-none absolute inset-0 z-0"
          />

          <div
            className="about-mobile-book-stage relative z-10 w-full max-w-[272px] sm:max-w-[340px]"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="about-mobile-book-tilt">
              <div aria-hidden="true" className="about-mobile-book-shadow" />

              <div className="about-mobile-book-cover">
                {showOpenPages && (
                  <div className="about-mobile-pages-shell">
                    {/* Complete full-height stationary page underneath */}
                    <div className="about-mobile-page-base">
                      <BookPage
                        page={basePage}
                        side="right"
                        compact
                        isAccessible={lifecycle === "open"}
                      />
                    </div>

                    {/* Complete-transition turning page */}
                    {movingPage && (isTurningForward || isTurningBackward) && (
                      <div
                        key={
                          isTurningForward
                            ? `mfwd-${safeCommitted}-${safeTarget}`
                            : `mbwd-${safeCommitted}-${safeTarget}`
                        }
                        aria-hidden="true"
                        className={`about-mobile-turning-page ${
                          isTurningForward
                            ? "about-mobile-turning-page--forward"
                            : "about-mobile-turning-page--backward"
                        }`}
                        onAnimationEnd={(e) => {
                          if (e.target === e.currentTarget) {
                            completeActiveAnimation();
                          }
                        }}
                      >
                        <BookPage
                          page={movingPage}
                          side="right"
                          compact
                          isAccessible={false}
                        />
                        <div className="about-mobile-turn-shade" />
                      </div>
                    )}

                    <div aria-hidden="true" className="about-mobile-gutter" />
                  </div>
                )}

                {/* Two-sided opaque closed hardcover face anchored on left binding edge */}
                {showClosedCover && (
                  <div
                    key={
                      lifecycle === "opening"
                        ? "mopen"
                        : lifecycle === "closing"
                          ? "mclose"
                          : "mclosed"
                    }
                    className={`about-mobile-closed-cover ${
                      lifecycle === "opening"
                        ? "about-mobile-closed-cover--opening"
                        : lifecycle === "closing"
                          ? "about-mobile-closed-cover--closing"
                          : ""
                    }`}
                    onAnimationEnd={(e) => {
                      if (
                        e.target === e.currentTarget &&
                        (lifecycle === "opening" || lifecycle === "closing")
                      ) {
                        completeActiveAnimation();
                      }
                    }}
                  >
                    <div className="about-cover-face about-cover-face--front">
                      <ClosedBookCover compact />
                    </div>
                    <div
                      className="about-cover-face about-cover-face--back"
                      aria-hidden="true"
                    >
                      <div className="about-cover-inner-endpaper" />
                    </div>
                  </div>
                )}
                <BookBookmarks
                  bookmarks={aboutBookConfig.bookmarks}
                  activeIndex={committedIndex}
                  mode="mobile"
                  onSelect={(pageIdx) => goToIndex(pageIdx)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Zone 3: Compact accessible page navigation & mobile social actions */}
        <div className="relative z-10 px-4 pt-2 sm:px-8">
          <div className="mx-auto flex w-full max-w-[360px] flex-wrap items-center justify-between gap-2.5 sm:max-w-[420px]">
            <BookNavigation
              currentIndex={committedIndex}
              totalCount={pages.length}
              labelPrefix="page"
              onPrevious={() => goToIndex(committedIndex - 1)}
              onNext={() => goToIndex(committedIndex + 1)}
            />
            <div className="flex items-center gap-1.5">
              {getConfiguredSocialActions().map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  aria-label={item.label}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface/90 text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft"
                >
                  {item.icon}
                </a>
              ))}
              {socialProfileConfig.resumeUrl && (
                <a
                  href={socialProfileConfig.resumeUrl}
                  download
                  aria-label="Download Resume"
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-cta px-2.5 text-xs font-medium text-white transition-colors hover:bg-cta-hover"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CV</span>
                </a>
              )}
              {getConfiguredSocialActions().length === 0 &&
                !socialProfileConfig.resumeUrl && (
                  <a
                    href="#contact"
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface/90 px-3 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft"
                  >
                    <span>Contact</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  </a>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
