"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PROPOSAL_CATALOGUES,
  getChapterForPageIndex,
  getFlatPages,
  type ProposalType,
} from "@/config/proposal-catalogues.config";
import type { EnquiryContextData } from "@/config/services.config";
import { ProposalBookPage } from "@/components/services/ProposalBookPage";

export type ProposalBookLifecycle =
  | "closed"
  | "opening"
  | "open"
  | "turning-forward"
  | "turning-backward"
  | "closing";

interface ProposalBookProps {
  readonly proposalType: ProposalType;
  readonly onClose: () => void;
  readonly onSelectChapterEnquiry: (enquiry: EnquiryContextData) => void;
}

const DOUBLE_PAGE_MIN_WIDTH = 720;
const TURN_DURATION_MS = 560;
const TURN_FALLBACK_MS = 640;
const OPEN_CLOSE_DURATION_MS = 320;
const WHEEL_THRESHOLD_PX = 95;
const WHEEL_COOLDOWN_MS = 520;
const DRAG_COMMIT_PX = 64;

/**
 * Reusable interactive 6-page leather proposal catalogue.
 * Supports desktop double-page 3D spreads (01–02, 03–04, 05–06) and mobile
 * single-page reading (01..06), with bookmark tabs, wheel/trackpad intent,
 * drag/swipe gestures, keyboard navigation, and reduced-motion support.
 */
export function ProposalBook({
  proposalType,
  onClose,
}: ProposalBookProps) {
  const catalogue = PROPOSAL_CATALOGUES[proposalType];
  const flatPages = getFlatPages(catalogue);

  const stageRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const animTimerRef = useRef<number | null>(null);
  const animTokenRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const wheelAccumRef = useRef(0);
  const wheelCooldownUntilRef = useRef(0);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragHorizontalRef = useRef<boolean | null>(null);
  const mountedRef = useRef(true);

  const [isDoublePage, setIsDoublePage] = useState(true);
  const [lifecycle, setLifecycle] = useState<ProposalBookLifecycle>("opening");
  const [committedPageIndex, setCommittedPageIndex] = useState(0); // 0..5
  const [targetPageIndex, setTargetPageIndex] = useState(0); // 0..5
  const [dragOffsetPx, setDragOffsetPx] = useState(0);

  const committedSpread = Math.floor(committedPageIndex / 2); // 0..2
  const targetSpread = Math.floor(targetPageIndex / 2); // 0..2
  const activeChapter = getChapterForPageIndex(catalogue, committedPageIndex);

  const clearAnimTimer = useCallback(() => {
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  // Track mount status & clean up any pending animation timers
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearAnimTimer();
    };
  }, [clearAnimTimer]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      if (mq.matches) {
        clearAnimTimer();
        setLifecycle((current) => {
          if (current === "closing") {
            onClose();
            return "closed";
          }
          if (current === "turning-forward" || current === "turning-backward") {
            setCommittedPageIndex(targetPageIndex);
          }
          return "open";
        });
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [clearAnimTimer, onClose, targetPageIndex]);

  // Observe book container width for double vs single page mode
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateMode = () => {
      const width = el.clientWidth || window.innerWidth;
      const nextDouble = width >= DOUBLE_PAGE_MIN_WIDTH;
      setIsDoublePage((prev) => {
        if (prev !== nextDouble) {
          // Cancel any in-flight page turn cleanly while preserving page index
          clearAnimTimer();
          animTokenRef.current += 1;
          setLifecycle((life) => (life === "closing" ? "closing" : "open"));
        }
        return nextDouble;
      });
    };

    updateMode();
    const observer = new ResizeObserver(updateMode);
    observer.observe(el);
    return () => observer.disconnect();
  }, [clearAnimTimer]);

  // Opening sequence + body scroll lock + initial focus
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    if (reducedMotionRef.current) {
      setLifecycle("open");
    } else {
      const token = animTokenRef.current + 1;
      animTokenRef.current = token;
      animTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current || animTokenRef.current !== token) return;
        setLifecycle("open");
      }, OPEN_CLOSE_DURATION_MS + 60);
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const commitTurn = useCallback(
    (expectedToken: number, nextPageIdx: number) => {
      if (!mountedRef.current || animTokenRef.current !== expectedToken) return;
      clearAnimTimer();
      setCommittedPageIndex(nextPageIdx);
      setTargetPageIndex(nextPageIdx);
      setLifecycle("open");
    },
    [clearAnimTimer]
  );

  const navigateToPageIndex = useCallback(
    (rawTarget: number) => {
      if (lifecycle !== "open") return;

      const maxIdx = 5;
      const normalized = isDoublePage
        ? Math.floor(Math.max(0, Math.min(maxIdx, rawTarget)) / 2) * 2
        : Math.max(0, Math.min(maxIdx, rawTarget));

      if (normalized === (isDoublePage ? committedSpread * 2 : committedPageIndex)) {
        return;
      }

      if (reducedMotionRef.current) {
        setCommittedPageIndex(normalized);
        setTargetPageIndex(normalized);
        return;
      }

      const isForward = normalized > committedPageIndex;
      const token = animTokenRef.current + 1;
      animTokenRef.current = token;
      setTargetPageIndex(normalized);
      setLifecycle(isForward ? "turning-forward" : "turning-backward");

      clearAnimTimer();
      animTimerRef.current = window.setTimeout(() => {
        commitTurn(token, normalized);
      }, TURN_FALLBACK_MS);
    },
    [
      clearAnimTimer,
      commitTurn,
      committedPageIndex,
      committedSpread,
      isDoublePage,
      lifecycle,
    ]
  );

  const handleNext = useCallback(() => {
    const nextIdx = isDoublePage
      ? (committedSpread + 1) * 2
      : committedPageIndex + 1;
    if (nextIdx > 5) return;
    navigateToPageIndex(nextIdx);
  }, [committedPageIndex, committedSpread, isDoublePage, navigateToPageIndex]);

  const handlePrev = useCallback(() => {
    const prevIdx = isDoublePage
      ? (committedSpread - 1) * 2
      : committedPageIndex - 1;
    if (prevIdx < 0) return;
    navigateToPageIndex(prevIdx);
  }, [committedPageIndex, committedSpread, isDoublePage, navigateToPageIndex]);

  const handleSelectBookmark = useCallback(
    (spreadIdx: 0 | 1 | 2) => {
      navigateToPageIndex(spreadIdx * 2);
    },
    [navigateToPageIndex]
  );

  const triggerClose = useCallback(() => {
    if (lifecycle === "closing") return;
    clearAnimTimer();
    animTokenRef.current += 1;

    if (reducedMotionRef.current) {
      onClose();
      return;
    }

    setLifecycle("closing");
    const token = animTokenRef.current;
    animTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current || animTokenRef.current !== token) return;
      onClose();
    }, OPEN_CLOSE_DURATION_MS);
  }, [clearAnimTimer, lifecycle, onClose]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        triggerClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      } else if (event.key === "Home") {
        event.preventDefault();
        navigateToPageIndex(0);
      } else if (event.key === "End") {
        event.preventDefault();
        navigateToPageIndex(isDoublePage ? 4 : 5);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev, isDoublePage, navigateToPageIndex, triggerClose]);

  // Scoped wheel/trackpad page-turn detection (respects internal scroll first)
  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      const now = Date.now();
      if (lifecycle !== "open" || now < wheelCooldownUntilRef.current) {
        return;
      }

      // Normalize deltaMode (0: px, 1: line, 2: page)
      let deltaY = event.deltaY;
      if (event.deltaMode === 1) deltaY *= 32;
      if (event.deltaMode === 2) deltaY *= window.innerHeight || 600;

      // Ignore tiny noise
      if (Math.abs(deltaY) < 4) return;

      // Allow inner vertical scrolling when content actually overflows
      const scrollContainer = (event.target as HTMLElement | null)?.closest(
        ".proposal-page-scroll"
      ) as HTMLElement | null;

      if (scrollContainer) {
        const canScrollDown =
          scrollContainer.scrollTop + scrollContainer.clientHeight <
          scrollContainer.scrollHeight - 2;
        const canScrollUp = scrollContainer.scrollTop > 2;

        if ((deltaY > 0 && canScrollDown) || (deltaY < 0 && canScrollUp)) {
          wheelAccumRef.current = 0;
          return;
        }
      }

      const maxIdx = isDoublePage ? 2 : 5;
      const currentPos = isDoublePage ? committedSpread : committedPageIndex;
      if ((deltaY > 0 && currentPos >= maxIdx) || (deltaY < 0 && currentPos <= 0)) {
        wheelAccumRef.current = 0;
        return;
      }

      event.preventDefault();
      wheelAccumRef.current += deltaY;

      if (Math.abs(wheelAccumRef.current) >= WHEEL_THRESHOLD_PX) {
        const direction = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        wheelCooldownUntilRef.current = now + WHEEL_COOLDOWN_MS;
        if (direction > 0) handleNext();
        else handlePrev();
      }
    },
    [committedPageIndex, committedSpread, handleNext, handlePrev, isDoublePage, lifecycle]
  );

  // Horizontal drag/swipe gesture via Pointer Events (does not hijack vertical scroll)
  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (lifecycle !== "open") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a, input, label")) return;

      dragStartXRef.current = event.clientX;
      dragStartYRef.current = event.clientY;
      dragHorizontalRef.current = null;
      setDragOffsetPx(0);
    },
    [lifecycle]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (dragStartXRef.current === null || dragStartYRef.current === null) {
        return;
      }
      const dx = event.clientX - dragStartXRef.current;
      const dy = event.clientY - dragStartYRef.current;

      if (dragHorizontalRef.current === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        dragHorizontalRef.current = Math.abs(dx) > Math.abs(dy) * 1.25;
      }

      if (dragHorizontalRef.current) {
        setDragOffsetPx(Math.max(-120, Math.min(120, dx)));
      }
    },
    []
  );

  const finishDrag = useCallback(() => {
    if (dragHorizontalRef.current && Math.abs(dragOffsetPx) >= DRAG_COMMIT_PX) {
      if (dragOffsetPx < 0) handleNext();
      else handlePrev();
    }
    dragStartXRef.current = null;
    dragStartYRef.current = null;
    dragHorizontalRef.current = null;
    setDragOffsetPx(0);
  }, [dragOffsetPx, handleNext, handlePrev]);

  // Derived page slots for desktop double-page spread + 3D turning sheet
  const isTurningForward = lifecycle === "turning-forward";
  const isTurningBackward = lifecycle === "turning-backward";
  const isTurning = isTurningForward || isTurningBackward;

  const currentLeftPage = flatPages[committedSpread * 2];
  const currentRightPage = flatPages[committedSpread * 2 + 1];
  const targetLeftPage = flatPages[targetSpread * 2];
  const targetRightPage = flatPages[targetSpread * 2 + 1];

  const baseLeftPage = isTurningForward ? currentLeftPage : targetLeftPage;
  const baseRightPage = isTurningBackward ? currentRightPage : targetRightPage;

  const canGoPrev = isDoublePage ? committedSpread > 0 : committedPageIndex > 0;
  const canGoNext = isDoublePage ? committedSpread < 2 : committedPageIndex < 5;

  const currentSinglePage = flatPages[committedPageIndex];

  return (
    <div
      className="proposal-folio-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6"
      data-state={lifecycle === "closing" ? "closing" : "open"}
      onClick={triggerClose}
    >
      <div
        ref={stageRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-book-title"
        data-cover={proposalType}
        data-state={lifecycle === "closing" ? "closing" : "open"}
        onClick={(event) => event.stopPropagation()}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="proposal-folio relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[940px] flex-col touch-pan-y select-text sm:max-h-[calc(100dvh-2.5rem)]"
      >
        <h2 id="proposal-book-title" className="sr-only">
          {catalogue.label} proposal catalogue — {activeChapter.label}
        </h2>

        {/* Physical stitched leather cover */}
        <div className="proposal-folio-cover relative flex min-h-0 flex-1 flex-col">
          <div
            aria-hidden="true"
            className="proposal-folio-stitch pointer-events-none"
          />

          {/* Three subtle edge bookmark tabs for direct chapter jumps */}
          <div
            role="tablist"
            aria-label="Proposal chapters"
            className="proposal-bookmarks"
          >
            {catalogue.chapters.map((chapter) => {
              const isActive = activeChapter.id === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${chapter.label} chapter`}
                  onClick={() => handleSelectBookmark(chapter.spreadIndex)}
                  style={{ backgroundColor: chapter.bookmarkColor }}
                  className={`proposal-bookmark-tab ${
                    isActive ? "is-active" : ""
                  }`}
                >
                  <span className="proposal-bookmark-label">{chapter.label}</span>
                </button>
              );
            })}
          </div>

          {/* Matching leather clasp with brushed brass snap button (desktop) */}
          {isDoublePage && (
            <div
              aria-hidden="true"
              className="proposal-folio-clasp pointer-events-none flex"
            >
              <span className="proposal-folio-clasp-stitch" />
              <span className="proposal-folio-brass-snap" />
            </div>
          )}

          {/* ============================================================== */}
          {/* DOUBLE-PAGE SPREAD (Desktop & wide tablet >= 720px)            */}
          {/* ============================================================== */}
          {isDoublePage ? (
            <div className="proposal-book-spread relative z-10 grid h-[min(572px,calc(100dvh-4.5rem))] min-h-[420px] grid-cols-2">
              {/* Central leather binding spine */}
              <div
                aria-hidden="true"
                className="proposal-folio-spine pointer-events-none"
              />

              {/* Base Left Page */}
              <div className="relative h-full min-h-0 overflow-hidden rounded-l-[7px]">
                <ProposalBookPage
                  page={baseLeftPage}
                  side="left"
                  totalPages={6}
                  isAccessible={!isTurning}
                />
                {canGoPrev && !isTurning && (
                  <button
                    type="button"
                    aria-label="Previous chapter pages"
                    onClick={handlePrev}
                    className="proposal-corner-hit proposal-corner-hit--left"
                  />
                )}
              </div>

              {/* Base Right Page */}
              <div className="relative h-full min-h-0 overflow-hidden rounded-r-[7px]">
                <ProposalBookPage
                  page={baseRightPage}
                  side="right"
                  totalPages={6}
                  isAccessible={!isTurning}
                  showCloseButton
                  closeButtonRef={closeButtonRef}
                  onClose={triggerClose}
                />
                {canGoNext && !isTurning && (
                  <button
                    type="button"
                    aria-label="Next chapter pages"
                    onClick={handleNext}
                    className="proposal-corner-hit proposal-corner-hit--right"
                  />
                )}
              </div>

              {/* 3D Turning Sheet (only mounted while animating!) */}
              {isTurning && (
                <div
                  key={`${lifecycle}-${committedSpread}-${targetSpread}`}
                  aria-hidden="true"
                  className={`proposal-turning-sheet ${
                    isTurningForward
                      ? "proposal-turning-sheet--forward"
                      : "proposal-turning-sheet--backward"
                  }`}
                  style={{
                    animationDuration: `${TURN_DURATION_MS}ms`,
                  }}
                  onAnimationEnd={(event) => {
                    if (event.target === event.currentTarget) {
                      commitTurn(animTokenRef.current, targetPageIndex);
                    }
                  }}
                >
                  {/* Front face */}
                  <div className="proposal-sheet-face proposal-sheet-face--front">
                    <ProposalBookPage
                      page={isTurningForward ? currentRightPage : currentLeftPage}
                      side={isTurningForward ? "right" : "left"}
                      totalPages={6}
                      isAccessible={false}
                    />
                    <div className="proposal-sheet-shade" />
                  </div>
                  {/* Reverse face */}
                  <div className="proposal-sheet-face proposal-sheet-face--back">
                    <ProposalBookPage
                      page={isTurningForward ? targetLeftPage : targetRightPage}
                      side={isTurningForward ? "left" : "right"}
                      totalPages={6}
                      isAccessible={false}
                    />
                    <div className="proposal-sheet-shade" />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ============================================================== */
            /* SINGLE-PAGE READER (Mobile & narrow tablet < 720px)            */
            /* ============================================================== */
            <div className="proposal-book-single relative z-10 flex h-[min(680px,calc(100dvh-4.5rem))] min-h-[380px] flex-col overflow-hidden rounded-[8px]">
              <div
                key={`single-${committedPageIndex}`}
                className={`h-full w-full ${
                  lifecycle === "turning-forward"
                    ? "proposal-single-in--forward"
                    : lifecycle === "turning-backward"
                    ? "proposal-single-in--backward"
                    : ""
                }`}
                style={
                  dragOffsetPx !== 0
                    ? { transform: `translateX(${dragOffsetPx * 0.25}px)` }
                    : undefined
                }
                onAnimationEnd={() => {
                  if (isTurning) {
                    commitTurn(animTokenRef.current, targetPageIndex);
                  }
                }}
              >
                <ProposalBookPage
                  page={
                    isTurning ? flatPages[targetPageIndex] : currentSinglePage
                  }
                  side="single"
                  totalPages={6}
                  isAccessible={!isTurning}
                  showCloseButton
                  closeButtonRef={closeButtonRef}
                  onClose={triggerClose}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
