import { quickAboutIntroContent } from "@/config/enhancements.config";

/**
 * Optional concise About introduction prepared behind
 * `enhancementFlags.quickAboutIntroduction`.
 */
export function QuickAboutIntro() {
  return (
    <div className="mt-4 max-w-[38ch] space-y-2.5 text-sm leading-relaxed text-muted">
      <p>{quickAboutIntroContent.summary}</p>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-foreground/85">
        {quickAboutIntroContent.pillars.map((pillar) => (
          <li key={pillar}>{pillar}</li>
        ))}
      </ul>
    </div>
  );
}
