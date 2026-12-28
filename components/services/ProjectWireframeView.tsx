import type { ProjectBlueprintConfig } from "@/config/project-blueprint.config";

interface ProjectWireframeViewProps {
  readonly project: ProjectBlueprintConfig;
}

/**
 * Low-fidelity structural wireframe stage bridging Blueprint → UI Preview.
 */
export function ProjectWireframeView({ project }: ProjectWireframeViewProps) {
  return (
    <div className="services-demo-step flex h-full w-full flex-col bg-[#101726] p-5 text-slate-200">
      <div className="flex items-center justify-between border-b border-dashed border-white/25 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded border border-dashed border-indigo-300/70 bg-indigo-500/15 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-indigo-200">
            Wireframe
          </span>
          <span className="text-[14px] font-bold text-white">
            {project.name} Layout Structure
          </span>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          Stage 2 / 3
        </span>
      </div>

      {/* Structural wireframe grid */}
      <div className="mt-4 grid flex-1 grid-cols-[26%_1fr] gap-4">
        <div className="flex flex-col gap-2.5 rounded-lg border border-dashed border-white/20 p-3">
          <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
            Navigation
          </p>
          {project.modules.slice(0, 5).map((mod) => (
            <div
              key={mod}
              className="rounded border border-dashed border-white/20 bg-white/5 px-2.5 py-2 text-[10.5px] font-medium text-slate-200"
            >
              {mod}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex h-[108px] flex-col justify-between rounded-lg border border-dashed border-indigo-300/35 bg-indigo-500/8 p-4">
            <span className="font-mono text-[9px] uppercase tracking-wider text-indigo-200">
              Primary Content Frame
            </span>
            <p className="text-[15px] font-bold text-white">
              {project.shortDescription}
            </p>
          </div>

          <div className="grid flex-1 grid-cols-3 gap-3">
            {project.businessRequirements.slice(0, 3).map((req) => (
              <div
                key={req}
                className="flex flex-col justify-between rounded-lg border border-dashed border-white/22 bg-white/4 p-3"
              >
                <span className="font-mono text-[8.5px] uppercase text-slate-400">
                  Block
                </span>
                <p className="text-[11px] font-semibold leading-snug text-slate-100">
                  {req}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
