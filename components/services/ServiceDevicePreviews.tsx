"use client";

import type { ServiceOfferingConfig } from "@/config/services.config";

interface ServiceDevicePreviewsProps {
  readonly service: ServiceOfferingConfig;
  readonly compact?: boolean;
}

/**
 * Reusable static CSS Desktop Monitor + Smartphone frames displaying
 * service-specific illustrative previews with lightweight 300ms crossfades.
 * No videos, canvas loops, or image frame sequences.
 */
export function ServiceDevicePreviews({
  service,
  compact = false,
}: ServiceDevicePreviewsProps) {
  return (
    <div
      className={`relative flex items-end justify-center ${
        compact ? "gap-3 sm:gap-5" : "w-full gap-4 lg:gap-5"
      }`}
    >
      {/* Desktop Monitor */}
      <div
        className={`relative flex flex-col items-center ${
          compact ? "w-[74%] max-w-[380px]" : "w-[78%]"
        }`}
      >
        <div
          aria-hidden="true"
          className="services-device-shadow pointer-events-none absolute -bottom-2.5 left-[6%] right-[6%] h-5"
        />

        {/* Monitor Bezel */}
        <div className="relative z-10 w-full rounded-[12px] border border-white/15 bg-[#121621] p-1.5 shadow-[0_18px_36px_-14px_rgba(0,0,0,0.72)]">
          {/* Display Area */}
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[7px] bg-gradient-to-br from-[#0e1429] via-[#131b35] to-[#1e1b4b] p-3 text-slate-100 sm:p-4">
            <div
              key={service.id}
              className="services-fade-in flex h-full flex-col justify-between"
            >
              {/* Mock browser/app top chrome */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                  <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                </div>
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-indigo-200 sm:text-[9px]">
                  {service.previewLabel}
                </span>
              </div>

              {/* Service preview body */}
              <div className="my-auto py-1">
                <p className="font-display text-xs font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-sm md:text-[15px]">
                  {service.previewHeadline}
                </p>
                <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-slate-300 sm:text-[10px]">
                  {service.previewTagline}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {service.previewMetrics.map((metric) => (
                    <span
                      key={metric}
                      className="rounded border border-indigo-400/30 bg-indigo-500/15 px-1.5 py-0.5 text-[8px] font-semibold text-indigo-200 sm:text-[9px]"
                    >
                      {metric}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom decorative bars */}
              <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                <div className="h-4 rounded bg-white/8 sm:h-5" />
                <div className="h-4 rounded bg-indigo-500/25 sm:h-5" />
                <div className="h-4 rounded bg-white/8 sm:h-5" />
              </div>
            </div>
          </div>

          {/* Chin */}
          <div className="flex h-3 items-center justify-center">
            <span className="h-1 w-1 rounded-full bg-white/25" />
          </div>
        </div>

        {/* Stand neck & base */}
        <div
          aria-hidden="true"
          className="relative z-0 h-5 w-[16%] bg-gradient-to-b from-[#2b3040] to-[#1a1e2a]"
        />
        <div
          aria-hidden="true"
          className="relative z-0 h-2 w-[38%] rounded-full bg-gradient-to-b from-[#3d4356] to-[#1f2432] shadow-md"
        />
      </div>

      {/* Companion Smartphone */}
      <div
        className={`relative z-20 shrink-0 ${
          compact ? "w-[23%] max-w-[104px]" : "w-[20%] max-w-[116px]"
        }`}
      >
        <div
          aria-hidden="true"
          className="services-device-shadow pointer-events-none absolute -bottom-2 left-[4%] right-[4%] h-4"
        />
        <div className="relative z-10 w-full rounded-[14px] border border-white/20 bg-[#10141f] p-1 shadow-[0_14px_28px_-10px_rgba(0,0,0,0.75)]">
          {/* Notch */}
          <div
            aria-hidden="true"
            className="mx-auto mb-1 h-1 w-7 rounded-full bg-black/70"
          />
          <div className="aspect-[9/17] w-full overflow-hidden rounded-[9px] bg-gradient-to-b from-[#131b35] to-[#1e1b4b] p-2 text-white">
            <div
              key={`${service.id}-phone`}
              className="services-fade-in flex h-full flex-col justify-between"
            >
              <div>
                <p className="text-[7px] font-bold uppercase tracking-[0.06em] text-indigo-300">
                  {service.previewLabel}
                </p>
                <div className="mt-1.5 h-1.5 w-4/5 rounded bg-white/80" />
                <div className="mt-1 h-1 w-3/5 rounded bg-white/35" />
              </div>

              <div className="space-y-1.5" aria-hidden="true">
                <div className="h-5 rounded bg-indigo-500/30 ring-1 ring-indigo-300/20" />
                <div className="h-5 rounded bg-white/10" />
              </div>

              <div className="h-4 rounded bg-cta/90" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
