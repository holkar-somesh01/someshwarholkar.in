import type { BookPageData } from "@/config/about-book.config";

interface BookPageProps {
  page: BookPageData;
  side: "left" | "right";
  isAccessible?: boolean;
  compact?: boolean;
}

/**
 * Reusable warm-ivory paper page rendering full-height semantic HTML content
 * with optional closing statement and decorative name signature on Page 06.
 */
export function BookPage({
  page,
  side,
  isAccessible = true,
  compact = false,
}: BookPageProps) {
  const sidePaperClass =
    side === "left" ? "about-paper-left" : "about-paper-right";

  return (
    <article
      aria-hidden={!isAccessible}
      className={`about-paper-face about-font-body ${sidePaperClass} flex h-full w-full flex-col justify-between overflow-hidden select-text ${
        compact
          ? "rounded-lg px-5 py-5 sm:px-7 sm:py-6"
          : "px-4 py-3.5 lg:px-5 lg:py-4 xl:px-6 xl:py-5"
      }`}
    >
      <div className="min-h-0 flex-1">
        <div aria-hidden="true" className="h-[2px] w-7 bg-[#3435D5]" />

        <h3
          className={`about-font-display mt-1.5 font-bold leading-[1.12] tracking-[-0.02em] text-[#111938] ${
            compact
              ? "text-xl sm:text-[23px]"
              : "text-[15.5px] lg:text-[17.5px] xl:text-[20px]"
          }`}
        >
          {page.title}
        </h3>

        {page.paragraphs && page.paragraphs.length > 0 && (
          <div
            className={`mt-2 space-y-1.5 text-[#1f263e] lg:mt-2.5 lg:space-y-2 ${
              compact
                ? "text-[14px] leading-[1.52] sm:text-[15px]"
                : "text-[10.5px] leading-[1.36] lg:text-[11.25px] lg:leading-[1.4] xl:text-[12.25px] xl:leading-[1.44]"
            }`}
          >
            {page.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
        )}

        {page.bullets && page.bullets.length > 0 && (
          <ul
            className={`mt-2 space-y-1 text-[#1f263e] lg:mt-2.5 ${
              compact
                ? "text-[13.5px] leading-[1.4] sm:text-[14.5px]"
                : "text-[10.5px] leading-[1.3] lg:text-[11px] xl:text-[12px] xl:leading-[1.36]"
            }`}
          >
            {page.bullets.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#3435D5]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {page.closingStatement && (
          <p
            className={`mt-2 italic text-[#2c3450] ${
              compact
                ? "text-[12.5px] leading-[1.4]"
                : "text-[10px] leading-[1.3] lg:text-[10.5px] xl:text-[11.5px]"
            }`}
          >
            {page.closingStatement}
          </p>
        )}

        {page.signature && (
          <div className="mt-2 pt-0.5">
            <p
              className={`about-font-display font-semibold tracking-[-0.015em] text-[#151e40] ${
                compact
                  ? "text-[15px] sm:text-[16.5px]"
                  : "text-[12px] lg:text-[13px] xl:text-[14.5px]"
              }`}
            >
              {page.signature.name}
            </p>
            <p
              className={`text-[#5b5142] ${
                compact
                  ? "text-[10.5px]"
                  : "text-[9px] lg:text-[9.5px] xl:text-[10px]"
              }`}
            >
              {page.signature.role}
            </p>
          </div>
        )}
      </div>

      <footer className="mt-1.5 shrink-0 flex items-center justify-end border-t border-[#d8cbb4] pt-1.5 text-[10.5px] font-medium tracking-[0.06em] text-[#3a352d] lg:text-[11px]">
        <span>{page.pageNumber}</span>
      </footer>
    </article>
  );
}
