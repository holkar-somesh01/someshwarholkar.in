"use client";

import "@/styles/services-plans.css";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  DEFAULT_SERVICE_ID,
  PROPOSAL_PLANS,
  SERVICES_LIST,
  SERVICES_STAGE,
  type PlanId,
  type ServiceId,
} from "@/config/services.config";
import { ServiceDevicePreviews } from "@/components/services/ServiceDevicePreviews";
import { ProposalFiles } from "@/components/services/ProposalFiles";

/**
 * Interactive Services & Plans (#services) section framed inside the
 * photorealistic wooden desk studio scene.
 *
 * Desktop (>= 1024px): Unified 1672x941 scene with left service selectors,
 * right grounded desktop monitor + smartphone, and 3 horizontal proposal files.
 * Mobile & Tablet (< 1024px): Clean vertical flow with natural scrolling.
 */
export function ServicesSection() {
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceId>(DEFAULT_SERVICE_ID);
  const [activePlanId, setActivePlanId] = useState<PlanId | null>(null);

  const selectedService =
    SERVICES_LIST.find((s) => s.id === selectedServiceId) ?? SERVICES_LIST[0];

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative w-full scroll-mt-16 overflow-x-clip border-t border-border bg-background text-foreground"
    >
      {/* ================================================================== */}
      {/* Desktop (>= 1024px): Unified 1672x941 Photorealistic Studio Scene  */}
      {/* ================================================================== */}
      <div
        className="relative hidden w-full lg:block"
        style={{
          aspectRatio: `${SERVICES_STAGE.width} / ${SERVICES_STAGE.height}`,
        }}
      >
        <div
          aria-hidden="true"
          className="services-studio-bg pointer-events-none absolute inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="services-left-scrim pointer-events-none absolute inset-0 z-10 hidden dark:block"
        />

        {/* Left Content Area */}
        <div
          className="absolute z-20 flex flex-col justify-center"
          style={{
            left: "4.6%",
            top: "10%",
            width: "26.5%",
            bottom: "10%",
          }}
        >
          <h2
            id="services-heading"
            className="font-display text-[clamp(2.2rem,3.6vw,3.35rem)] font-black leading-[1.04] tracking-[-0.028em] text-foreground"
          >
            Services &amp; <span className="text-accent">Plans</span>
          </h2>
          <p className="mt-2.5 text-[clamp(0.9rem,1.08vw,1.05rem)] text-muted">
            The right solution for your business.
          </p>

          {/* Vertically arranged service selectors */}
          <div
            role="tablist"
            aria-label="Development services"
            className="mt-6 flex flex-col items-start gap-2.5"
          >
            {SERVICES_LIST.map((service) => {
              const isSelected = service.id === selectedServiceId;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`cursor-pointer border-b-2 pb-1 text-left font-display text-[clamp(0.95rem,1.2vw,1.15rem)] font-bold tracking-[-0.015em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                    isSelected
                      ? "border-accent text-foreground"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  {service.title}
                </button>
              );
            })}
          </div>

          {/* Active service description & verified stack */}
          <div
            key={selectedService.id}
            role="tabpanel"
            className="services-fade-in mt-5"
          >
            <p className="max-w-[30ch] text-[clamp(0.84rem,0.98vw,0.95rem)] leading-relaxed text-foreground/85">
              {selectedService.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedService.technologies.slice(0, 5).map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-border bg-surface/80 px-2 py-0.5 text-[10px] font-semibold text-foreground backdrop-blur-sm dark:border-white/12 dark:bg-[#141a2e]/75"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <a
            href="#contact"
            className="group mt-6 inline-flex h-11 w-fit items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>Discuss your project</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Right Tabletop: Desktop Monitor & Smartphone */}
        <div
          className="absolute z-20"
          style={{
            left: "49%",
            top: "27%",
            width: "39%",
          }}
        >
          <ServiceDevicePreviews service={selectedService} />
        </div>

        {/* Foreground Walnut Table: 3 Interactive Proposal Files */}
        <div
          className="absolute z-20"
          style={{
            left: "34%",
            bottom: "8.5%",
            width: "59%",
          }}
        >
          <ProposalFiles
            plans={PROPOSAL_PLANS}
            activePlanId={activePlanId}
            selectedService={selectedService}
            onSelectPlan={setActivePlanId}
            layout="desktop"
          />
        </div>
      </div>

      {/* ================================================================== */}
      {/* Mobile & Tablet (< 1024px): Clean Vertical Studio Flow             */}
      {/* ================================================================== */}
      <div className="mx-auto max-w-[820px] px-4 py-14 sm:px-6 sm:py-16 lg:hidden">
        <div>
          <h2 className="font-display text-[clamp(2.1rem,8vw,3rem)] font-black leading-[1.04] tracking-[-0.028em] text-foreground">
            Services &amp; <span className="text-accent">Plans</span>
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            The right solution for your business.
          </p>

          {/* Service selectors */}
          <div
            role="tablist"
            aria-label="Development services"
            className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5"
          >
            {SERVICES_LIST.map((service) => {
              const isSelected = service.id === selectedServiceId;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`cursor-pointer border-b-2 pb-1 text-left font-display text-sm font-bold transition-colors sm:text-base ${
                    isSelected
                      ? "border-accent text-foreground"
                      : "border-transparent text-muted hover:text-foreground"
                  }`}
                >
                  {service.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active service preview + details */}
        <div
          key={`${selectedService.id}-mobile`}
          role="tabpanel"
          className="services-fade-in mt-6 rounded-2xl border border-border bg-surface-subtle p-5 sm:p-6"
        >
          <ServiceDevicePreviews service={selectedService} compact />

          <p className="mt-6 text-sm leading-relaxed text-foreground sm:text-[15px]">
            {selectedService.description}
          </p>

          <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-muted sm:grid-cols-2 sm:text-[13px]">
            {selectedService.offerings.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {selectedService.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-foreground"
              >
                {tech}
              </span>
            ))}
          </div>

          <a
            href="#contact"
            className="mt-6 inline-flex h-11 items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-colors hover:bg-cta-hover"
          >
            <span>Discuss your project</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Proposal files */}
        <div className="mt-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            Engagement Plans
          </p>
          <ProposalFiles
            plans={PROPOSAL_PLANS}
            activePlanId={activePlanId}
            selectedService={selectedService}
            onSelectPlan={setActivePlanId}
            layout="stacked"
          />
        </div>
      </div>
    </section>
  );
}
