import { CheckCircle2, Globe, Smartphone, Sparkles } from "lucide-react";
import type {
  PreviewSectionData,
  ProjectBlueprintConfig,
} from "@/config/project-blueprint.config";

interface DesktopProductPreviewProps {
  readonly project: ProjectBlueprintConfig;
  readonly scrollRef: React.RefObject<HTMLDivElement | null>;
  readonly onManualScroll: (progress: number) => void;
}

interface PhoneProductPreviewProps {
  readonly project: ProjectBlueprintConfig;
  readonly scrollProgress: number;
  readonly viewMode: "blueprint" | "wireframe" | "ui";
}

function DesktopSectionBlock({
  section,
}: {
  readonly section: PreviewSectionData;
}) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.045] p-5">
      <p className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-indigo-300">
        {section.eyebrow}
      </p>
      <h5 className="mt-1 text-[19px] font-black leading-tight tracking-tight text-white">
        {section.title}
      </h5>
      <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300">
        {section.subtitle}
      </p>

      {section.layout === "hero" && (
        <div className="mt-4 flex flex-wrap gap-2">
          {section.items.map((item, i) => (
            <span
              key={item.title}
              className={`rounded-lg px-4 py-2 text-[11px] font-bold ${
                i === 0
                  ? "bg-indigo-500 text-white"
                  : "border border-white/20 text-slate-200"
              }`}
            >
              {item.title}
            </span>
          ))}
        </div>
      )}

      {(section.layout === "cards" || section.layout === "grid") && (
        <div
          className={`mt-4 grid gap-3 ${
            section.items.length >= 3 ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          {section.items.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-white/10 bg-[#0d1426] p-3.5"
            >
              <span className="inline-block rounded bg-indigo-500/20 px-2 py-0.5 text-[9px] font-semibold text-indigo-200">
                {item.meta}
              </span>
              <p className="mt-2 text-[12px] font-bold text-white">
                {item.title}
              </p>
            </div>
          ))}
        </div>
      )}

      {(section.layout === "list" ||
        section.layout === "split" ||
        section.layout === "flow") && (
        <div className="mt-3.5 space-y-2">
          {section.items.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0d1426] px-3.5 py-2.5 text-[11.5px]"
            >
              <span className="flex items-center gap-2 font-semibold text-slate-100">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                {item.title}
              </span>
              <span className="text-[10px] font-medium text-indigo-300">
                {item.meta}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * Scrollable multi-section desktop UI preview inside the 640×400 monitor.
 * Auto-scrolls smoothly through meaningful sections and yields immediately
 * when the user scrolls manually.
 */
export function DesktopProductPreview({
  project,
  scrollRef,
  onManualScroll,
}: DesktopProductPreviewProps) {
  const handleUserScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    onManualScroll(el.scrollTop / max);
  };

  return (
    <div className="services-demo-step flex h-full w-full flex-col bg-[#0b1120] text-slate-100">
      {/* Top chrome bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 bg-[#11182c] px-4">
        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 text-indigo-300" />
          <span className="text-[12.5px] font-black text-white">
            {project.desktopBrand}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-medium text-slate-300">
          {project.modules.slice(0, 4).map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
        <span className="h-6 rounded-md bg-indigo-500 px-2.5 text-[9.5px] font-bold leading-6 text-white">
          Get Started
        </span>
      </div>

      {/* Scrollable multi-section content */}
      <div
        ref={scrollRef}
        onWheel={handleUserScroll}
        onTouchMove={handleUserScroll}
        className="services-preview-scroll pointer-events-auto flex-1 space-y-4 overflow-y-auto p-5"
      >
        {project.previewSections.map((section) => (
          <DesktopSectionBlock key={section.id} section={section} />
        ))}
        <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-4 text-center">
          <p className="text-[11px] font-semibold text-indigo-200">
            End of {project.name} demonstration · Built with{" "}
            {project.technologies.slice(0, 3).join(", ")}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Synchronized smartphone companion screen inside the 220×415 logical canvas.
 * Maps normalized scrollProgress (0..1) onto the mobile section list so
 * differing desktop/mobile heights remain cleanly synchronized.
 */
export function PhoneProductPreview({
  project,
  scrollProgress,
  viewMode,
}: PhoneProductPreviewProps) {
  const sections = project.phoneSections;
  const activeIdx = Math.min(
    sections.length - 1,
    Math.max(0, Math.round(scrollProgress * (sections.length - 1)))
  );
  const activeSection = sections[activeIdx] ?? sections[0];

  return (
    <div className="flex h-full w-full flex-col bg-[#0b1120] text-slate-100">
      <div className="flex h-14 shrink-0 items-end justify-between border-b border-white/10 bg-[#11182c] px-3.5 pb-2">
        <span className="flex items-center gap-1.5 truncate text-[11px] font-black text-white">
          <Smartphone className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
          <span className="truncate">{project.mobileAppLabel}</span>
        </span>
        <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-indigo-200">
          {viewMode === "blueprint"
            ? "Spec"
            : viewMode === "wireframe"
            ? "Wire"
            : "Live"}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between overflow-hidden p-4">
        {viewMode === "blueprint" ? (
          <div
            key={`${project.id}-phone-bp`}
            className="services-demo-step space-y-3"
          >
            <span className="inline-flex items-center gap-1 rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-cyan-300">
              <Sparkles className="h-2.5 w-2.5" /> Spec Flow
            </span>
            <h5 className="text-[16px] font-black leading-tight text-white">
              {project.name}
            </h5>
            <p className="text-[10.5px] leading-relaxed text-slate-300">
              {project.shortDescription}
            </p>
            <div className="space-y-1.5 pt-1">
              {project.userFlow.slice(0, 4).map((step, i) => (
                <div
                  key={step}
                  className="flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-cyan-100"
                >
                  <span className="font-mono text-[9px] text-cyan-300">
                    0{i + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            key={`${project.id}-phone-${activeSection.id}-${viewMode}`}
            className="services-demo-step space-y-3"
          >
            <span className="inline-block rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-200">
              {activeSection.eyebrow}
            </span>
            <h5 className="text-[18px] font-black leading-tight text-white">
              {activeSection.title}
            </h5>
            <p className="text-[11px] leading-relaxed text-slate-300">
              {activeSection.subtitle}
            </p>
            <div className="space-y-2 pt-1">
              {activeSection.items.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/6 px-3 py-2.5 text-[11px]"
                >
                  <span className="font-semibold text-white">{item.title}</span>
                  <span className="text-[9px] text-indigo-300">
                    {item.meta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section sync progress dots */}
        <div className="flex items-center justify-center gap-1.5 pt-2">
          {sections.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${
                i === activeIdx ? "w-4 bg-indigo-400" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
