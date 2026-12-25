"use client";

import { useEffect, useState } from "react";
import type { BookBookmarkData, BookSpreadData } from "@/config/about-book.config";
import type { BookLifecycleState } from "@/hooks/useBookStateMachine";
import { BookBookmarks } from "@/components/about/BookBookmarks";
import { BookPage } from "@/components/about/BookPage";
import { BookSpread } from "@/components/about/BookSpread";
import { ClosedBookCover } from "@/components/about/ClosedBookCover";

const DESK_BG_WIDTH = 1672;
const DESK_BG_HEIGHT = 941;
const BOOK_CENTER_X = 955;
const BOOK_CENTER_Y = 562;
const BOOK_BASE_WIDTH = 630;
const BOOK_ASPECT = 1.54;
const PHONE_LEFT_X = 1396;

interface DeskBox {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

function computeDeskBox(stageW: number, stageH: number): DeskBox | null {
  if (stageW < 1024 || stageH <= 0) return null;

  const scale = Math.max(stageW / DESK_BG_WIDTH, stageH / DESK_BG_HEIGHT);
  const offsetX = DESK_BG_WIDTH * scale - stageW;
  const offsetY = DESK_BG_HEIGHT * scale - stageH;

  const containerW = Math.min(stageW, 1440);
  const leftColEnd = (stageW - containerW) / 2 + 48 + (containerW - 96) * 0.34;
  const phoneX = PHONE_LEFT_X * scale - offsetX;
  const availW = Math.max(360, phoneX - leftColEnd - 44);
  const width = Math.round(Math.min(BOOK_BASE_WIDTH * scale, availW));
  const height = Math.round(width / BOOK_ASPECT);

  const rawCenterX = BOOK_CENTER_X * scale - offsetX;
  const minCenterX = leftColEnd + 22 + width / 2;
  const maxCenterX = phoneX - 22 - width / 2;
  const centerX = Math.max(minCenterX, Math.min(maxCenterX, rawCenterX));
  const centerY = BOOK_CENTER_Y * scale - offsetY;

  return {
    left: Math.round(centerX - width / 2),
    top: Math.round(centerY - height / 2),
    width,
    height,
  };
}

interface InteractiveBookProps {
  spreads: readonly BookSpreadData[];
  bookmarks: readonly BookBookmarkData[];
  committedIndex: number;
  targetIndex: number;
  lifecycle: BookLifecycleState;
  deskStageRef: React.RefObject<HTMLDivElement | null>;
  onSelectBookmark: (spreadIndex: number) => void;
  onAnimationComplete: () => void;
}

/**
 * Desktop double-page physical book seated on the wooden desk.
 * Starts completely CLOSED around its central spine (left: 50%),
 * opens smoothly into the double-page spread on first scroll, and
 * executes complete self-finishing 3D page turns.
 */
export function InteractiveBook({
  spreads,
  bookmarks,
  committedIndex,
  targetIndex,
  lifecycle,
  deskStageRef,
  onSelectBookmark,
  onAnimationComplete,
}: InteractiveBookProps) {
  const [deskBox, setDeskBox] = useState<DeskBox | null>(null);

  useEffect(() => {
    const el = deskStageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setDeskBox(computeDeskBox(rect.width, rect.height));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [deskStageRef]);

  const isClosed = lifecycle === "closed";
  const isOpeningOrClosing =
    lifecycle === "opening" || lifecycle === "closing";
  const isFullyOpen = !isClosed && !isOpeningOrClosing;
  const firstSpread = spreads[0];

  return (
    <div
      className={
        deskBox
          ? "lg:pointer-events-auto lg:absolute lg:z-20"
          : "mx-auto w-full max-w-[min(100%,560px)]"
      }
      style={
        deskBox
          ? {
              left: `${deskBox.left}px`,
              top: `${deskBox.top}px`,
              width: `${deskBox.width}px`,
              height: `${deskBox.height}px`,
            }
          : undefined
      }
    >
      <div className="about-book-stage h-full w-full">
        <div
          className={`about-book-desk-tilt ${
            deskBox ? "h-full w-full" : "aspect-[1.56/1] w-full"
          }`}
        >
          {/* Desk contact shadow matches closed vs open book footprint */}
          <div
            aria-hidden="true"
            className="about-book-shadow transition-all duration-500 ease-out"
            style={
              isClosed ? { left: "48%", right: "-2.5%" } : undefined
            }
          />

          {/* Fully open double-page book (mounted ONLY once opening finishes) */}
          {isFullyOpen && (
            <div className="about-book-cover h-full w-full">
              <BookSpread
                spreads={spreads}
                committedIndex={Math.max(0, committedIndex)}
                targetIndex={Math.max(0, targetIndex)}
                lifecycle={lifecycle}
                onAnimationComplete={onAnimationComplete}
              />
            </div>
          )}

          {/* Opening / Closing: ONLY right-side paper stack sits underneath (NO premature left page!) */}
          {isOpeningOrClosing && (
            <div className="about-book-right-shell">
              <div className="about-book-right-paper">
                <BookPage
                  page={firstSpread.rightPage}
                  side="right"
                  isAccessible={false}
                />
              </div>
            </div>
          )}

          {/* Two-sided opaque hardcover anchored at central spine (front = title, back = Ch 01 left page) */}
          {(isClosed || isOpeningOrClosing) && (
            <div
              key={
                lifecycle === "opening"
                  ? "open"
                  : lifecycle === "closing"
                    ? "close"
                    : "closed"
              }
              className={`about-desktop-closed-book ${
                lifecycle === "opening"
                  ? "about-desktop-closed-book--opening"
                  : lifecycle === "closing"
                    ? "about-desktop-closed-book--closing"
                    : ""
              }`}
              onAnimationEnd={(e) => {
                if (e.target === e.currentTarget && isOpeningOrClosing) {
                  onAnimationComplete();
                }
              }}
            >
              <div className="about-cover-face about-cover-face--front">
                <ClosedBookCover />
              </div>
              <div
                className="about-cover-face about-cover-face--back"
                aria-hidden="true"
              >
                <div className="h-full w-full overflow-hidden rounded-[3px_0_0_3px]">
                  <BookPage
                    page={firstSpread.leftPage}
                    side="left"
                    isAccessible={false}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Subtle fabric chapter bookmarks along the right book edge */}
          <BookBookmarks
            bookmarks={bookmarks}
            activeIndex={committedIndex}
            mode="desktop"
            onSelect={onSelectBookmark}
          />
        </div>
      </div>
    </div>
  );
}
