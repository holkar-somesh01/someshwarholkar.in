import type { BookSpreadData } from "@/config/about-book.config";
import type { BookLifecycleState } from "@/hooks/useBookStateMachine";
import { BookPage } from "@/components/about/BookPage";
import { TurningPage } from "@/components/about/TurningPage";

interface BookSpreadProps {
  spreads: readonly BookSpreadData[];
  committedIndex: number;
  targetIndex: number;
  lifecycle: BookLifecycleState;
  onAnimationComplete?: () => void;
}

/**
 * Full-height double-page spread renderer synchronized with the finite state machine.
 * Guarantees both left & right pages match their committed spread and never expose
 * the hardcover underneath during or after any page turn.
 */
export function BookSpread({
  spreads,
  committedIndex,
  targetIndex,
  lifecycle,
  onAnimationComplete,
}: BookSpreadProps) {
  const safeCommitted = Math.max(0, Math.min(spreads.length - 1, committedIndex));
  const safeTarget = Math.max(0, Math.min(spreads.length - 1, targetIndex));

  const isTurningForward =
    lifecycle === "turning-forward" && safeTarget !== safeCommitted;
  const isTurningBackward =
    lifecycle === "turning-backward" && safeTarget !== safeCommitted;

  // Determine stationary pages underneath the turning sheet
  const leftSpread = isTurningBackward
    ? spreads[safeTarget]
    : spreads[safeCommitted];
  const rightSpread = isTurningForward
    ? spreads[safeTarget]
    : spreads[safeCommitted];

  // For the turning sheet, front = lower spread's right page, back = higher spread's left page
  const frontPage = isTurningForward
    ? spreads[safeCommitted].rightPage
    : spreads[safeTarget].rightPage;
  const backPage = isTurningForward
    ? spreads[safeTarget].leftPage
    : spreads[safeCommitted].leftPage;

  const isInteractiveOpen = lifecycle === "open";

  return (
    <div className="about-book-pages-shell">
      <div className="about-stationary-half about-stationary-half--left">
        <BookPage
          page={leftSpread.leftPage}
          side="left"
          isAccessible={isInteractiveOpen}
        />
      </div>

      <div className="about-stationary-half about-stationary-half--right">
        <BookPage
          page={rightSpread.rightPage}
          side="right"
          isAccessible={isInteractiveOpen}
        />
      </div>

      {isTurningForward && (
        <TurningPage
          key={`fwd-${safeCommitted}-${safeTarget}`}
          direction="forward"
          frontPage={frontPage}
          backPage={backPage}
          onAnimationComplete={onAnimationComplete}
        />
      )}

      {isTurningBackward && (
        <TurningPage
          key={`bwd-${safeCommitted}-${safeTarget}`}
          direction="backward"
          frontPage={frontPage}
          backPage={backPage}
          onAnimationComplete={onAnimationComplete}
        />
      )}

      <div aria-hidden="true" className="about-book-spine" />
    </div>
  );
}
