"use client";

import { useMemo } from "react";
import { buildPreviewSrcDoc } from "@/data/coding-demo";
import type { RobotTimelinePhase } from "@/types/coding.types";

interface LivePreviewProps {
  html: string;
  css: string;
  phase: RobotTimelinePhase;
}

/**
 * Isolated sandboxed iframe rendering ONLY trusted predefined HTML/CSS snapshots.
 * `sandbox=""` blocks all scripts, forms, popups, and top-level navigation.
 */
export function LivePreview({ html, css, phase }: LivePreviewProps) {
  const srcDoc = useMemo(() => buildPreviewSrcDoc(html, css), [html, css]);
  const isTransitioning = phase === "saving" || phase === "rendering";

  return (
    <div className="relative h-full min-h-[220px] w-full overflow-hidden rounded-b-xl bg-[#f7f8fc]">
      <iframe
        title="Live HTML and CSS output preview"
        sandbox=""
        srcDoc={srcDoc}
        loading="eager"
        className={`h-full min-h-[220px] w-full border-0 transition-opacity duration-200 ${
          isTransitioning ? "opacity-80" : "opacity-100 animate-preview-reveal"
        }`}
      />
      {isTransitioning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#f7f8fc]/60 backdrop-blur-[1px]"
        >
          <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
            {phase === "saving" ? "Autosaving changes…" : "Rendering final layout…"}
          </span>
        </div>
      )}
    </div>
  );
}
