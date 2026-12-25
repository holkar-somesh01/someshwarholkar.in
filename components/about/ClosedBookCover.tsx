interface ClosedBookCoverProps {
  compact?: boolean;
}

/**
 * Pure HTML + CSS premium navy-blue leather hardcover front face with subtle
 * embossed monogram, muted gold foil typography, inner border, spine ridge,
 * and a small fabric bookmark ribbon peeking beneath the bottom edge.
 */
export function ClosedBookCover({ compact = false }: ClosedBookCoverProps) {
  return (
    <div className="about-closed-cover-face" aria-hidden="true">
      <div className="about-closed-cover-spine" />

      <div
        className={`relative z-10 flex flex-col items-center text-center ${
          compact ? "px-8" : "px-6"
        }`}
      >
        <div className="about-cover-monogram mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#d6c297]/40 bg-[#0d1530]/45">
          <span className="about-font-display about-cover-emboss-title text-base font-bold tracking-[0.06em]">
            SH
          </span>
        </div>

        <p
          className={`about-font-display about-cover-emboss-title font-bold leading-[1.15] tracking-[-0.015em] ${
            compact ? "text-xl sm:text-2xl" : "text-lg lg:text-xl xl:text-[22px]"
          }`}
        >
          Someshwar Holkar
        </p>

        <span className="my-3 h-[1px] w-12 bg-[#d6c297]/45" />

        <p
          className={`about-font-body about-cover-emboss-subtitle uppercase tracking-[0.2em] ${
            compact
              ? "text-[10px] sm:text-[10.5px]"
              : "text-[9px] lg:text-[9.5px] xl:text-[10px]"
          }`}
        >
          The Developer Behind the Code
        </p>
      </div>

      {/* Subtle fabric bookmark ribbon tail peeking at bottom edge */}
      <div className="about-cover-ribbon" />
    </div>
  );
}
