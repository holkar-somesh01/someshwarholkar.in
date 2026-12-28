"use client";

import type { KeyboardEvent } from "react";
import type { ServiceDefinition, ServiceId } from "@/config/services.config";

interface ServiceSelectorProps {
  readonly services: readonly ServiceDefinition[];
  readonly activeServiceId: ServiceId;
  readonly onSelectService: (serviceId: ServiceId) => void;
  readonly orientation?: "vertical" | "horizontal";
  readonly idPrefix: string;
  readonly mobileShortLabels?: Readonly<Partial<Record<ServiceId, string>>>;
}

/**
 * Accessible keyboard-navigable service selector supporting Arrow keys,
 * Home, and End navigation without remounting the Services section.
 */
export function ServiceSelector({
  services,
  activeServiceId,
  onSelectService,
  orientation = "vertical",
  idPrefix,
  mobileShortLabels,
}: ServiceSelectorProps) {
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const isVertical = orientation === "vertical";
    let nextIndex: number | null = null;

    if (
      (isVertical && event.key === "ArrowDown") ||
      (!isVertical && event.key === "ArrowRight")
    ) {
      nextIndex = (index + 1) % services.length;
    } else if (
      (isVertical && event.key === "ArrowUp") ||
      (!isVertical && event.key === "ArrowLeft")
    ) {
      nextIndex = (index - 1 + services.length) % services.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = services.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = services[nextIndex];
      onSelectService(target.id);
      document.getElementById(`${idPrefix}-tab-${target.id}`)?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Development services"
      aria-orientation={orientation}
      className={
        orientation === "vertical"
          ? "flex flex-col items-start gap-2.5"
          : "flex flex-wrap items-center gap-x-5 gap-y-2.5"
      }
    >
      {services.map((service, index) => {
        const isSelected = service.id === activeServiceId;
        const displayLabel = mobileShortLabels?.[service.id] ?? service.title;
        return (
          <button
            key={service.id}
            id={`${idPrefix}-tab-${service.id}`}
            type="button"
            role="tab"
            aria-label={service.title}
            aria-selected={isSelected}
            aria-controls={`${idPrefix}-panel-${service.id}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelectService(service.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`cursor-pointer border-b-2 pb-1 text-left font-display font-bold tracking-[-0.015em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
              orientation === "vertical"
                ? "text-[clamp(1rem,1.25vw,1.2rem)]"
                : "text-[13.5px] sm:text-[15px]"
            } ${
              isSelected
                ? "border-accent text-foreground"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {displayLabel}
          </button>
        );
      })}
    </div>
  );
}
