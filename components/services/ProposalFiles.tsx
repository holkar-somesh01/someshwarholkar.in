"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Check, FolderOpen, X } from "lucide-react";
import { profileConfig } from "@/config/profile.config";
import type {
  PlanId,
  ProposalPlanConfig,
  ServiceOfferingConfig,
} from "@/config/services.config";

interface ProposalFilesProps {
  readonly plans: readonly ProposalPlanConfig[];
  readonly activePlanId: PlanId | null;
  readonly selectedService: ServiceOfferingConfig;
  readonly onSelectPlan: (planId: PlanId | null) => void;
  readonly layout?: "desktop" | "stacked";
}

function buildEnquiryMailto(serviceTitle: string, planTitle: string): string {
  const subject = `${planTitle} — ${serviceTitle} Enquiry`;
  const body = `Hi ${profileConfig.displayName},\n\nI would like to discuss ${serviceTitle} under the ${planTitle} model.\n`;
  return `mailto:${profileConfig.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function ProposalFiles({
  plans,
  activePlanId,
  selectedService,
  onSelectPlan,
  layout = "desktop",
}: ProposalFilesProps) {
  const triggerRefs = useRef<Partial<Record<PlanId, HTMLButtonElement | null>>>(
    {}
  );
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastOpenedIdRef = useRef<PlanId | null>(null);

  const activePlan = plans.find((plan) => plan.id === activePlanId) ?? null;

  useEffect(() => {
    if (activePlanId) {
      lastOpenedIdRef.current = activePlanId;
      closeButtonRef.current?.focus();

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          onSelectPlan(null);
        }
      };

      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }

    if (lastOpenedIdRef.current) {
      const returnTarget = triggerRefs.current[lastOpenedIdRef.current];
      lastOpenedIdRef.current = null;
      returnTarget?.focus();
    }
    return undefined;
  }, [activePlanId, onSelectPlan]);

  return (
    <>
      <div
        className={
          layout === "desktop"
            ? "grid w-full grid-cols-3 gap-4"
            : "grid w-full grid-cols-1 gap-3.5 sm:grid-cols-3"
        }
      >
        {plans.map((plan) => {
          const isOpen = activePlanId === plan.id;
          return (
            <button
              key={plan.id}
              ref={(el) => {
                triggerRefs.current[plan.id] = el;
              }}
              type="button"
              data-active={isOpen}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              onClick={() => onSelectPlan(isOpen ? null : plan.id)}
              className="services-file-card group cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            >
              {/* Index folder tab */}
              <span
                aria-hidden="true"
                className="ml-2 inline-block rounded-t-md border border-b-0 border-[#daba8a]/40 bg-[#252c45] px-2.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] text-[#e7cca2]"
              >
                PLAN {plan.tabLabel}
              </span>

              {/* File cover + peeking ivory pages */}
              <div className="services-file-cover p-4">
                <div className="services-file-pages" aria-hidden="true" />
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-extrabold leading-snug text-[#fff6ea] sm:text-[15px]">
                      {plan.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#d4d9ea]/80">
                      {plan.subtitle}
                    </p>
                  </div>
                  <FolderOpen
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#e7cca2]/85 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-indigo-300">
                  Open proposal →
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Accessible opened proposal document modal */}
      {activePlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
          onClick={() => onSelectPlan(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="proposal-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="services-modal-panel relative w-full max-w-[540px] rounded-2xl border border-border bg-surface p-6 text-foreground shadow-2xl sm:p-8"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => onSelectPlan(null)}
              aria-label="Close proposal document"
              className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-accent/45 hover:bg-accent-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">
              Plan {activePlan.tabLabel} · {selectedService.title}
            </p>
            <h3
              id="proposal-dialog-title"
              className="font-display mt-2 pr-8 text-2xl font-black tracking-[-0.025em] text-foreground"
            >
              {activePlan.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-muted">
              {activePlan.subtitle}
            </p>

            <div className="mt-5 rounded-xl border border-border bg-surface-subtle p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                Best suited for
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {activePlan.bestSuitedFor}
              </p>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                Included
              </p>
              <ul className="mt-2.5 space-y-2">
                {activePlan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-sm text-foreground"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                  Pricing
                </p>
                <p className="mt-0.5 text-sm font-bold text-foreground">
                  {activePlan.pricing}
                </p>
              </div>

              <a
                href={buildEnquiryMailto(
                  selectedService.title,
                  activePlan.title
                )}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-colors hover:bg-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span>{activePlan.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
