import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import type { ProjectBlueprintConfig } from "@/config/project-blueprint.config";

interface ProjectTechStackViewProps {
  readonly project: ProjectBlueprintConfig;
  readonly interactive?: boolean;
}

/**
 * Technology Stack & Related Project view inside the monitor screen and
 * expanded preview modal. Keeps all details strictly inside the right-side
 * preview surface without altering left-side Services content.
 */
export function ProjectTechStackView({
  project,
  interactive = false,
}: ProjectTechStackViewProps) {
  return (
    <div className="services-demo-step flex h-full w-full flex-col bg-[#0c1324] p-5 text-slate-100">
      <div className="flex items-center justify-between border-b border-white/12 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded border border-indigo-300/40 bg-indigo-500/20 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-indigo-200">
            <Layers className="h-3 w-3" /> Tech Stack
          </span>
          <h4 className="text-[15px] font-black text-white">{project.name}</h4>
        </div>
        <span className="font-mono text-[9.5px] text-slate-400">
          {project.technologies.length} Technologies
        </span>
      </div>

      <div className="mt-4 grid flex-1 grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
            Core Technologies
          </p>
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-1.5 text-[11.5px] font-bold text-indigo-100"
              >
                {tech}
              </span>
            ))}
          </div>

          <p className="pt-2 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
            Business Flow
          </p>
          <p className="text-[11px] leading-relaxed text-slate-300">
            {project.userFlow.join(" → ")}
          </p>
        </div>

        <div className="flex flex-col justify-between space-y-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Key Modules
            </p>
            <ul className="mt-2 space-y-1.5">
              {project.modules.slice(0, 5).map((mod) => (
                <li
                  key={mod}
                  className="flex items-center gap-2 text-[11.5px] font-medium text-slate-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>{mod}</span>
                </li>
              ))}
            </ul>
          </div>

          {project.relatedProjectSlug && project.relatedProjectLabel && (
            <div className="rounded-lg border border-cyan-300/25 bg-cyan-500/10 p-3">
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-cyan-300">
                Related Portfolio Project
              </p>
              {interactive ? (
                <Link
                  href={`/my-work/${project.relatedProjectSlug}`}
                  className="mt-1 inline-flex items-center gap-1 text-[12px] font-bold text-white hover:text-cyan-200"
                >
                  <span>{project.relatedProjectLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <p className="mt-1 text-[12px] font-bold text-white">
                  {project.relatedProjectLabel}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
