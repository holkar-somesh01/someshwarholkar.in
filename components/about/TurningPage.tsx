import type { BookPageData } from "@/config/about-book.config";
import { BookPage } from "@/components/about/BookPage";

interface TurningPageProps {
  direction: "forward" | "backward";
  frontPage: BookPageData;
  backPage: BookPageData;
  onAnimationComplete?: () => void;
}

/**
 * Complete-transition 3D turning sheet hinged strictly at the central spine.
 * Front face = right page of lower spread; back face = left page of higher spread.
 */
export function TurningPage({
  direction,
  frontPage,
  backPage,
  onAnimationComplete,
}: TurningPageProps) {
  return (
    <div
      className={`about-turning-sheet ${
        direction === "forward"
          ? "about-turning-sheet--forward"
          : "about-turning-sheet--backward"
      }`}
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          onAnimationComplete?.();
        }
      }}
    >
      <div className="about-sheet-face about-sheet-face--front">
        <BookPage page={frontPage} side="right" isAccessible={false} />
        <div className="about-sheet-shade" />
      </div>

      <div className="about-sheet-face about-sheet-face--back">
        <BookPage page={backPage} side="left" isAccessible={false} />
        <div className="about-sheet-shade" />
      </div>
    </div>
  );
}
