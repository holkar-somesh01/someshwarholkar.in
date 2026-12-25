import { stickyNoteContent } from "@/config/enhancements.config";

/**
 * Optional CSS-based sticky note prepared behind `enhancementFlags.stickyNote`.
 * Currently disabled in default config so the approved hero wall layout stays intact.
 */
export function StickyNote() {
  return (
    <aside
      aria-label="Currently exploring"
      className="pointer-events-auto w-[164px] -rotate-2 rounded-[3px] border border-[#e2cf7f] bg-[#fef3b8] px-3 py-2.5 text-[#2d2614] shadow-[0_8px_16px_-8px_rgba(0,0,0,0.4)]"
    >
      <p className="text-[11px] font-semibold tracking-tight">
        {stickyNoteContent.title}
      </p>
      <ul className="mt-1.5 space-y-1 text-[10.5px] leading-snug">
        {stickyNoteContent.items.map((item) => (
          <li key={item} className="flex items-start gap-1.5">
            <span aria-hidden="true">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
