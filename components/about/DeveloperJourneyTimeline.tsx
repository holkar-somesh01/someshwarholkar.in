import { developerJourneyItems } from "@/config/enhancements.config";

/**
 * Optional developer journey timeline prepared behind
 * `enhancementFlags.developerJourneyTimeline`. Uses no fabricated dates or metrics.
 */
export function DeveloperJourneyTimeline() {
  return (
    <ol className="space-y-3 border-l border-[#c9baa0] pl-4">
      {developerJourneyItems.map((item) => (
        <li key={item.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-[#3435D5]"
          />
          <h4 className="about-font-display text-sm font-bold text-[#141c3c]">
            {item.title}
          </h4>
          <p className="about-font-body mt-0.5 text-xs leading-relaxed text-[#2c3450]">
            {item.description}
          </p>
        </li>
      ))}
    </ol>
  );
}
