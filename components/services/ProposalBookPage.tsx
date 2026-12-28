import { Check, X } from "lucide-react";
import { profileConfig } from "@/config/profile.config";
import type { ProposalPage } from "@/config/proposal-catalogues.config";

interface ProposalBookPageProps {
  readonly page: ProposalPage;
  readonly side: "left" | "right" | "single";
  readonly totalPages: number;
  readonly isAccessible: boolean;
  readonly showCloseButton?: boolean;
  readonly closeButtonRef?: React.RefObject<HTMLButtonElement | null>;
  readonly onClose?: () => void;
}

function formatPageNumber(num: number): string {
  return String(num).padStart(2, "0");
}

function formatPricingLine(page: ProposalPage): string {
  if (!page.pricing) return "";
  if (typeof page.pricing.startingPrice === "number") {
    return `${page.pricing.currency} ${page.pricing.startingPrice.toLocaleString(
      "en-IN"
    )}`;
  }
  if (page.pricing.estimatedRange) {
    return `${page.pricing.currency} ${page.pricing.estimatedRange}`;
  }
  return page.pricing.customQuoteText;
}

/**
 * Single reusable opaque cream-paper page renderer used for all 18 physical
 * pages across New Project, Upgrade, and Support catalogues.
 */
export function ProposalBookPage({
  page,
  side,
  totalPages,
  isAccessible,
  showCloseButton = false,
  closeButtonRef,
  onClose,
}: ProposalBookPageProps) {
  const isLeft = page.side === "left";
  const pageSurfaceClass =
    side === "left"
      ? "proposal-book-page proposal-book-page--left"
      : side === "right"
      ? "proposal-book-page proposal-book-page--right"
      : "proposal-book-page proposal-book-page--single";

  return (
    <div
      className={`${pageSurfaceClass} flex h-full w-full flex-col overflow-hidden`}
      aria-hidden={!isAccessible}
      inert={!isAccessible ? true : undefined}
    >
      {/* Top document header line */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#d9ceb9] pb-2.5">
        <p className="truncate text-[11px] font-medium tracking-[0.02em] text-[#5e5445]">
          {side === "right"
            ? page.chapterLabel
            : `${profileConfig.displayName} / ${page.chapterLabel}`}
        </p>

        {showCloseButton && onClose ? (
          <button
            ref={closeButtonRef}
            type="button"
            tabIndex={isAccessible ? 0 : -1}
            onClick={onClose}
            aria-label="Close proposal catalogue"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#cfc2ab] bg-[#f4ede0] text-[#3a3329] transition-colors hover:border-[#3435d5]/55 hover:bg-[#3435d5]/10 hover:text-[#171512] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3435d5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <span className="shrink-0 font-mono text-[10px] font-medium text-[#7c705d]">
            {formatPageNumber(page.pageNumber)}
          </span>
        )}
      </div>

      {/* Scrollable paper body — cream background backs full content */}
      <div className="proposal-page-scroll mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto pr-1">
        {isLeft ? (
          <>
            <h3 className="font-display text-[1.45rem] font-black leading-[1.12] tracking-[-0.025em] text-[#171512] sm:text-[1.7rem]">
              {page.title}
            </h3>

            {page.description && (
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#52493d] sm:text-sm">
                {page.description}
              </p>
            )}

            {page.features && page.features.length > 0 && (
              <div className="mt-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#6d6251]">
                  Key features &amp; deliverables
                </p>
                <ul className="mt-3 space-y-2.5">
                  {page.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#25211b] sm:text-sm"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#3435d5]"
                        strokeWidth={2.4}
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <>
            <h3 className="font-display text-[1.32rem] font-black leading-[1.14] tracking-[-0.023em] text-[#171512] sm:text-[1.5rem]">
              {page.title}
            </h3>

            {page.pricing && (
              <div className="mt-4 grid grid-cols-1 gap-3 border-b border-[#d9ceb9] pb-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6d6251]">
                    Pricing ({page.pricing.currency})
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#171512]">
                    {formatPricingLine(page)}
                  </p>
                  {page.pricing.scopeNote && (
                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#5f5546]">
                      {page.pricing.scopeNote}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6d6251]">
                    Timeline
                  </p>
                  <p className="mt-1 text-[13px] font-semibold leading-snug text-[#171512]">
                    {page.pricing.deliveryTimeline}
                  </p>
                </div>
              </div>
            )}

            {page.support && (
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6d6251]">
                    {page.support.heading}
                  </p>
                  <p className="mt-1 text-[13px] font-bold text-[#171512]">
                    {page.support.durationLabel}
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {page.support.included.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[12.5px] leading-snug text-[#25211b]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3435d5]"
                          strokeWidth={2.4}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6d6251]">
                    Not included
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {page.support.excluded.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[12px] leading-snug text-[#5b5143]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#8c7f6b]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Page footer number */}
      <div className="mt-3 flex shrink-0 items-center justify-between border-t border-[#e1d7c4] pt-2 text-[10.5px] font-medium text-[#7c705d]">
        <span>{page.chapterLabel}</span>
        <span className="font-mono">
          {formatPageNumber(page.pageNumber)} / {formatPageNumber(totalPages)}
        </span>
      </div>
    </div>
  );
}
