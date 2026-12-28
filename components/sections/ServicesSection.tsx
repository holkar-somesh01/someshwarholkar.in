"use client";

import { ArrowUpRight } from "lucide-react";
import "@/styles/services-plans.css";
import { useCallback, useRef, useState } from "react";
import {
  DEFAULT_SERVICE_ID,
  PROPOSALS_LIST,
  SERVICES_LIST,
  SERVICES_MOBILE_STAGE,
  SERVICES_STAGE,
  getProposalContent,
  getServiceById,
  type EnquiryContextData,
  type ProposalServiceSelection,
  type RequirementId,
  type ServiceDefinition,
  type ServiceId,
} from "@/config/services.config";
import { SectionTransition } from "@/components/ui/SectionTransition";
import { ServiceSelector } from "@/components/services/ServiceSelector";
import { ServiceDescription } from "@/components/services/ServiceDescription";
import { DevicePreview } from "@/components/services/DevicePreview";
import { ProposalFiles } from "@/components/services/ProposalFiles";
import { ProposalBook } from "@/components/services/ProposalBook";

interface ServicesSectionProps {
  readonly onSelectEnquiry?: (enquiry: EnquiryContextData) => void;
}

/**
 * Interactive Services & Solutions (#services) section framed inside the
 * photorealistic wooden desk studio scene.
 *
 * State separation:
 * - `previewServiceId` controls the visual preview (defaults to web-development)
 * - `explicitServiceId` is set ONLY when the user explicitly selects a service
 * - `activeRequirementId` tracks the single open proposal file
 *
 * Desktop (>= 1024px): Unified 1672x941 scene with left service selectors,
 * right grounded desktop monitor + smartphone on stand, and 3 closed leather
 * proposal files on the wooden table.
 * Mobile & Tablet (< 1024px): Natural vertical studio flow with zero overflow.
 */
export function ServicesSection({ onSelectEnquiry }: ServicesSectionProps) {
  const [previewServiceId, setPreviewServiceId] =
    useState<ServiceId>(DEFAULT_SERVICE_ID);
  const [explicitServiceId, setExplicitServiceId] = useState<ServiceId | null>(
    null
  );
  const [activeRequirementId, setActiveRequirementId] =
    useState<RequirementId | null>(null);
  const [proposalServiceSelection, setProposalServiceSelection] =
    useState<ProposalServiceSelection>("not-sure");

  const returnFocusRef = useRef<HTMLElement | null>(null);
  const previewService = getServiceById(previewServiceId);

  const handleSelectService = useCallback((serviceId: ServiceId) => {
    setPreviewServiceId(serviceId);
    setExplicitServiceId(serviceId);
  }, []);

  const handleOpenProposal = useCallback(
    (requirementId: RequirementId) => {
      if (document.activeElement instanceof HTMLElement) {
        returnFocusRef.current = document.activeElement;
      }
      setProposalServiceSelection(explicitServiceId ?? "not-sure");
      setActiveRequirementId(requirementId);
    },
    [explicitServiceId]
  );

  const handleCloseProposal = useCallback(() => {
    setActiveRequirementId(null);
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target) {
      requestAnimationFrame(() => target.focus());
    }
  }, []);

  const handleChangeProposalService = useCallback(
    (selection: ProposalServiceSelection) => {
      setProposalServiceSelection(selection);
      if (selection !== "not-sure") {
        setPreviewServiceId(selection);
        setExplicitServiceId(selection);
      }
    },
    []
  );

  const scrollToContact = useCallback(() => {
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.location.hash = "contact";
    }
  }, []);

  const handleDiscussService = useCallback(
    (service: ServiceDefinition) => {
      setExplicitServiceId(service.id);
      onSelectEnquiry?.({
        serviceSelection: service.id,
        serviceLabel: service.title,
      });
      scrollToContact();
    },
    [onSelectEnquiry, scrollToContact]
  );

  const handleSelectBookEnquiry = useCallback(
    (enquiry: EnquiryContextData) => {
      onSelectEnquiry?.(enquiry);
      returnFocusRef.current = null;
      scrollToContact();
    },
    [onSelectEnquiry, scrollToContact]
  );

  const handleContinueFromProposal = useCallback(
    (requirementId: RequirementId) => {
      const content = getProposalContent(
        requirementId,
        proposalServiceSelection
      );
      handleSelectBookEnquiry({
        serviceSelection: proposalServiceSelection,
        serviceLabel: content.serviceLabel,
        requirementId,
        requirementLabel: content.requirementLabel,
        proposalTitle: content.title,
        projectType: content.projectType,
      });
      setActiveRequirementId(null);
    },
    [handleSelectBookEnquiry, proposalServiceSelection]
  );

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative w-full scroll-mt-16 overflow-x-clip bg-background text-foreground"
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
        <SectionTransition
          edge="top"
          variant="gradient"
          heightClassName="h-[48px] xl:h-[72px]"
        />
        <SectionTransition
          edge="bottom"
          variant="gradient"
          heightClassName="h-[48px] xl:h-[72px]"
        />

        {/* Left Tabletop: Grounded Monitor & Smartphone on Stand */}
        <div
          className="absolute z-20"
          style={{
            left: "15.5%",
            bottom: "37.5%",
            width: "40.5%",
          }}
        >
          <DevicePreview
            service={previewService}
            isPaused={Boolean(activeRequirementId)}
          />
        </div>

        {/* Left Foreground Wooden Table: 3 Realistic-Scale Proposal Files */}
        <div
          className="absolute z-20"
          style={{
            left: "14.5%",
            bottom: "8.5%",
            width: "34%",
          }}
        >
          <ProposalFiles
            proposals={PROPOSALS_LIST}
            activeRequirementId={activeRequirementId}
            serviceSelection={proposalServiceSelection}
            onOpenProposal={handleOpenProposal}
            onCloseProposal={handleCloseProposal}
            onChangeServiceSelection={handleChangeProposalService}
            onContinueToContact={handleContinueFromProposal}
            layout="desktop"
            renderModal={false}
          />
        </div>

        {/* Right Content Area (internally left-aligned, unchanged copy/styles) */}
        <div
          className="absolute z-20 flex flex-col justify-center"
          style={{
            left: "68.5%",
            top: "10%",
            width: "26.8%",
            bottom: "10%",
          }}
        >
          <h2
            id="services-heading"
            className="font-display text-[clamp(2.2rem,3.6vw,3.35rem)] font-black leading-[1.04] tracking-[-0.028em] text-foreground"
          >
            Services &amp; <span className="text-accent">Solutions</span>
          </h2>
          <p className="mt-2.5 text-[clamp(0.92rem,1.08vw,1.05rem)] text-muted">
            The right solution for your business.
          </p>

          <div className="mt-6">
            <ServiceSelector
              services={SERVICES_LIST}
              activeServiceId={previewServiceId}
              onSelectService={handleSelectService}
              orientation="vertical"
              idPrefix="services-desktop"
            />
          </div>

          <div className="mt-5">
            <ServiceDescription
              service={previewService}
              idPrefix="services-desktop"
              onDiscussProject={handleDiscussService}
            />
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* Mobile & Portrait Tablet (< 1024px): Compact Studio Composition    */}
      {/* ================================================================== */}
      <div className="relative lg:hidden">
        {/* Compact top content area matching the reference layout */}
        <div className="relative z-20 mx-auto max-w-[760px] px-4 pt-12 pb-6 sm:px-6 sm:pt-14 sm:pb-8">
          <h2 className="font-display text-[clamp(2.1rem,9.5vw,3.1rem)] font-black leading-[1.03] tracking-[-0.03em] text-foreground">
            Services &amp; <span className="text-accent">Solutions</span>
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            The right solution for your business.
          </p>

          <div className="mt-5">
            <ServiceSelector
              services={SERVICES_LIST}
              activeServiceId={previewServiceId}
              onSelectService={handleSelectService}
              orientation="horizontal"
              idPrefix="services-mobile"
              mobileShortLabels={{
                "web-development": "Website",
                "mobile-app-development": "Mobile App",
                "custom-software": "Custom Software",
              }}
            />
          </div>

          <div
            key={`${previewService.id}-mobile-copy`}
            id={`services-mobile-panel-${previewService.id}`}
            role="tabpanel"
            aria-labelledby={`services-mobile-tab-${previewService.id}`}
            className="services-fade-in mt-4"
          >
            <p className="max-w-[44ch] text-sm leading-relaxed text-foreground/90 sm:text-[15px]">
              {previewService.description}
            </p>
            <button
              type="button"
              onClick={() => handleDiscussService(previewService)}
              className="group mt-5 inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0"
            >
              <span>Discuss your project</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Grounded Mobile 4:5 Studio Scene (exact 1122x1402 coordinate system) */}
        <div className="w-full px-0 sm:px-6 sm:pb-6">
          <div
            className="services-mobile-scene relative mx-auto w-full max-w-[540px] overflow-hidden sm:rounded-2xl"
            style={{
              aspectRatio: `${SERVICES_MOBILE_STAGE.width} / ${SERVICES_MOBILE_STAGE.height}`,
            }}
          >
            <div
              aria-hidden="true"
              className="services-mobile-bg pointer-events-none absolute inset-0 z-0"
            />
            <SectionTransition
              edge="top"
              variant="gradient"
              heightClassName="h-[14%]"
            />
            <SectionTransition
              edge="bottom"
              variant="gradient"
              heightClassName="h-[7%]"
            />

            {/* Monitor & Smartphone resting side by side on rear tabletop */}
            <div
              className="absolute z-20"
              style={{
                left: "16%",
                right: "7%",
                bottom: "40.5%",
              }}
            >
              <DevicePreview
                service={previewService}
                isPaused={Boolean(activeRequirementId)}
              />
            </div>

            {/* Three closed leather proposal files in ONE row on foreground table */}
            <div
              className="absolute z-20"
              style={{
                left: "11%",
                right: "11%",
                bottom: "8.5%",
              }}
            >
              <ProposalFiles
                proposals={PROPOSALS_LIST}
                activeRequirementId={activeRequirementId}
                serviceSelection={proposalServiceSelection}
                onOpenProposal={handleOpenProposal}
                onCloseProposal={handleCloseProposal}
                onChangeServiceSelection={handleChangeProposalService}
                onContinueToContact={handleContinueFromProposal}
                onSelectChapterEnquiry={handleSelectBookEnquiry}
                layout="mobile-table"
                renderModal={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Single shared interactive multi-page ProposalBook */}
      {activeRequirementId && (
        <ProposalBook
          key={activeRequirementId}
          proposalType={activeRequirementId}
          onClose={handleCloseProposal}
          onSelectChapterEnquiry={handleSelectBookEnquiry}
        />
      )}
    </section>
  );
}
