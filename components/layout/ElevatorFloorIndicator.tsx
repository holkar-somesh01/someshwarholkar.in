"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const SECTION_FLOORS: readonly { readonly id: string; readonly floor: string }[] = [
  { id: "hero", floor: "01" },
  { id: "about", floor: "02" },
  { id: "portfolio", floor: "03" },
  { id: "services", floor: "04" },
  { id: "contact", floor: "05" },
  { id: "site-footer", floor: "06" },
];

/**
 * Illuminated digital elevator floor indicator seated inside the blank housing
 * above the studio elevator. Derives the active floor from visible sections via
 * IntersectionObserver (zero scroll listeners).
 */
export function ElevatorFloorIndicator() {
  const [floor, setFloor] = useState("06");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;

    const observed = SECTION_FLOORS.map(({ id, floor: code }) => ({
      el: document.getElementById(id),
      floor: code,
    })).filter((entry): entry is { el: HTMLElement; floor: string } =>
      Boolean(entry.el)
    );

    if (observed.length === 0) return undefined;

    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio);
        }

        let bestFloor = "06";
        let bestRatio = -1;
        for (const { el, floor: code } of observed) {
          const r = ratios.get(el.id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestFloor = code;
          }
        }
        if (bestRatio > 0) {
          setFloor(bestFloor);
        }
      },
      { threshold: [0, 0.15, 0.35, 0.6] }
    );

    for (const { el } of observed) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center gap-1 rounded-[2px] bg-[#08090d] font-mono text-[clamp(10px,1.05vw,17px)] font-bold tracking-[0.08em] text-[#f5efe2] shadow-[inset_0_0_8px_rgba(0,0,0,0.9)]"
    >
      <ArrowUp className="h-[0.82em] w-[0.82em] text-[#d8b4fe]" strokeWidth={2.6} />
      <span>{floor}</span>
    </div>
  );
}
