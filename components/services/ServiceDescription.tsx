"use client";

import { ArrowUpRight } from "lucide-react";
import type { ServiceDefinition } from "@/config/services.config";

interface ServiceDescriptionProps {
  readonly service: ServiceDefinition;
  readonly idPrefix: string;
  readonly onDiscussProject: (service: ServiceDefinition) => void;
  readonly showOfferings?: boolean;
  readonly maxTechCount?: number;
}

/**
 * Dynamic description, verified offerings, technology list, and primary
 * enquiry CTA for the currently previewed service.
 */
export function ServiceDescription({
  service,
  idPrefix,
  onDiscussProject,
  showOfferings = false,
  maxTechCount,
}: ServiceDescriptionProps) {
  const visibleTechnologies =
    typeof maxTechCount === "number"
      ? service.technologies.slice(0, maxTechCount)
      : service.technologies;

  return (
    <div
      key={service.id}
      id={`${idPrefix}-panel-${service.id}`}
      role="tabpanel"
      aria-labelledby={`${idPrefix}-tab-${service.id}`}
      className="services-fade-in"
    >
      <p
        className={`leading-relaxed text-foreground/90 ${
          showOfferings
            ? "text-sm sm:text-[15px]"
            : "max-w-[30ch] text-[clamp(0.86rem,1vw,0.96rem)]"
        }`}
      >
        {service.description}
      </p>

      {showOfferings && (
        <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-muted sm:grid-cols-2 sm:text-[13px]">
          {service.offerings.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}

      <p
        aria-label="Technologies used"
        className="mt-3.5 max-w-[34ch] text-xs font-medium leading-relaxed text-muted sm:text-[13px]"
      >
        {visibleTechnologies.join(" · ")}
      </p>

      <button
        type="button"
        onClick={() => onDiscussProject(service)}
        className="group mt-6 inline-flex h-11 w-fit cursor-pointer items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-cta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0"
      >
        <span>Discuss your project</span>
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
