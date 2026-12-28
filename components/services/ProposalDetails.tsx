"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { profileConfig } from "@/config/profile.config";
import {
  PROPOSAL_SERVICE_OPTIONS,
  getProposalContent,
  type ProposalServiceSelection,
  type RequirementId,
} from "@/config/services.config";

interface ProposalDetailsProps {
  readonly requirementId: RequirementId;
  readonly serviceSelection: ProposalServiceSelection;
  readonly onChangeServiceSelection: (
    selection: ProposalServiceSelection
  ) => void;
  readonly onClose: () => void;
  readonly onContinueToContact: () => void;
}

const CLOSE_ANIMATION_MS = 280;

/**
 * Realistic open two-page leather business proposal file built entirely in CSS
 * with separate physical cover, spine, stacked paper edges, cream pages, and
 * matching leather clasp.
 *
 * Desktop/Tablet (>= 768px): Two-page open spread (Left: Title, description,
 * service selector, pricing | Right: What's included, deliverables, timeline,
 * CTA, close button).
 * Mobile (< 768px): Readable single-page leather folio with natural scrolling.
 */
export function ProposalDetails({
  requirementId,
  serviceSelection,
  onChangeServiceSelection,
  onClose,
  onContinueToContact,
}: ProposalDetailsProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  const content = getProposalContent(requirementId, serviceSelection);

  const triggerClose = useCallback(() => {
    if (isClosing) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      onClose();
      return;
    }

    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, CLOSE_ANIMATION_MS);
  }, [isClosing, onClose]);

  useEffect(() => {
    const visibleClose =
      closeButtonRef.current && closeButtonRef.current.offsetParent !== null
        ? closeButtonRef.current
        : mobileCloseButtonRef.current;
    visibleClose?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        triggerClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [triggerClose]);

  return (
    <div
      className="proposal-folio-overlay fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-5 md:p-6"
      data-state={isClosing ? "closing" : "open"}
      onClick={triggerClose}
    >
      {/* Physical open leather folio wrapper */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-dialog-title"
        data-cover={requirementId}
        data-state={isClosing ? "closing" : "open"}
        onClick={(event) => event.stopPropagation()}
        className="proposal-folio relative my-auto w-full max-w-[900px]"
      >
        {/* Outer stitched leather cover */}
        <div className="proposal-folio-cover relative">
          {/* Stitched inner perimeter border */}
          <div
            aria-hidden="true"
            className="proposal-folio-stitch pointer-events-none"
          />

          {/* Central binding spine (desktop/tablet two-page spread) */}
          <div
            aria-hidden="true"
            className="proposal-folio-spine pointer-events-none hidden md:block"
          />

          {/* Matching leather clasp with brushed brass snap button */}
          <div
            aria-hidden="true"
            className="proposal-folio-clasp pointer-events-none hidden md:flex"
          >
            <span className="proposal-folio-clasp-stitch" />
            <span className="proposal-folio-brass-snap" />
          </div>

          {/* Two-page spread (stacks cleanly into single-page folio on mobile) */}
          <div className="proposal-folio-pages relative z-10 grid grid-cols-1 md:grid-cols-2">
            {/* ============================================================ */}
            {/* LEFT PAGE: Title, description, service selection & pricing   */}
            {/* ============================================================ */}
            <div className="proposal-page proposal-page-left relative flex flex-col">
              {/* Top folio header & mobile close button */}
              <div className="flex items-center justify-between gap-3 border-b border-[#d9ceb9] pb-3">
                <p className="truncate text-[11px] font-medium tracking-[0.02em] text-[#5c5345] sm:text-xs">
                  {profileConfig.displayName} / Project Proposal
                </p>
                <button
                  ref={mobileCloseButtonRef}
                  type="button"
                  onClick={triggerClose}
                  aria-label="Close proposal file"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#cfc2ab] bg-[#f4ede0] text-[#3a3329] transition-colors hover:border-[#3435d5]/55 hover:bg-[#3435d5]/10 hover:text-[#171512] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3435d5] md:hidden"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 flex flex-1 flex-col sm:mt-6">
                <h3
                  id="proposal-dialog-title"
                  className="font-display text-[1.55rem] font-black leading-[1.1] tracking-[-0.026em] text-[#171512] sm:text-[1.85rem] lg:text-[2rem]"
                >
                  {content.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#5c5345] sm:text-[14.5px]">
                  {content.bestSuitedFor}
                </p>

                {/* Service selection radio list */}
                <fieldset className="mt-6">
                  <legend className="text-sm font-bold tracking-[-0.01em] text-[#171512]">
                    Select service
                  </legend>
                  <div className="mt-3 space-y-2.5">
                    {PROPOSAL_SERVICE_OPTIONS.map((option) => {
                      const isSelected = option.id === serviceSelection;
                      return (
                        <label
                          key={option.id}
                          className="group flex cursor-pointer items-center gap-3 text-sm text-[#24201a] select-none sm:text-[15px]"
                        >
                          <input
                            type="radio"
                            name={`proposal-service-${requirementId}`}
                            value={option.id}
                            checked={isSelected}
                            onChange={() => onChangeServiceSelection(option.id)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                              isSelected
                                ? "border-[#3435d5] bg-[#3435d5]"
                                : "border-[#8e826e] bg-transparent group-hover:border-[#3435d5]/70"
                            }`}
                          >
                            {isSelected && (
                              <span className="h-[6px] w-[6px] rounded-full bg-white" />
                            )}
                          </span>
                          <span
                            className={`transition-colors ${
                              isSelected
                                ? "font-bold text-[#171512]"
                                : "font-medium text-[#3b352c] group-hover:text-[#171512]"
                            }`}
                          >
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Pricing block */}
                <div className="mt-auto border-t border-[#d9ceb9] pt-5 md:mt-8">
                  <p className="text-sm font-bold tracking-[-0.01em] text-[#171512]">
                    Pricing
                  </p>
                  <p className="mt-1 text-sm text-[#524a3e]">
                    {content.pricing}
                  </p>
                </div>
              </div>
            </div>

            {/* ============================================================ */}
            {/* RIGHT PAGE: Deliverables, timeline, contact CTA & close      */}
            {/* ============================================================ */}
            <div className="proposal-page proposal-page-right relative flex flex-col">
              {/* Top rule with close button (desktop/tablet) */}
              <div className="hidden items-center justify-end border-b border-[#d9ceb9] pb-2.5 md:flex">
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={triggerClose}
                  aria-label="Close proposal file"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#cfc2ab] bg-[#f4ede0] text-[#3a3329] transition-colors hover:border-[#3435d5]/55 hover:bg-[#3435d5]/10 hover:text-[#171512] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3435d5]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 flex flex-1 flex-col border-t border-[#d9ceb9] pt-5 md:mt-6 md:border-t-0 md:pt-0">
                <h4 className="font-display text-[1.4rem] font-black leading-[1.12] tracking-[-0.024em] text-[#171512] sm:text-[1.65rem]">
                  What&apos;s included
                </h4>

                <ul className="mt-4 space-y-2.5 sm:space-y-3">
                  {content.details.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-snug text-[#26221c] sm:text-[15px]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#3435d5]"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-[#d9ceb9] pt-5 md:mt-auto">
                  <p className="text-sm font-bold tracking-[-0.01em] text-[#171512]">
                    Timeline
                  </p>
                  <p className="mt-1 text-sm text-[#524a3e]">
                    {content.timeline}
                  </p>

                  <button
                    type="button"
                    onClick={onContinueToContact}
                    className="group mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#3435d5] px-6 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(52,53,213,0.55)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#292ab3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3435d5] active:translate-y-0 sm:w-auto"
                  >
                    <span>{content.ctaLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
