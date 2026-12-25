import { CheckCircle2 } from "lucide-react";
import { developmentWorkflowSteps } from "@/config/enhancements.config";

/**
 * Optional illustrative 5-step development workflow view designed to fit
 * cleanly inside the existing laptop screen renderer when explicitly enabled.
 * Does not simulate server execution or replace the default coding animation.
 */
export function DevelopmentWorkflowOverlay() {
  return (
    <div
      aria-label="Illustrative development workflow"
      className="flex h-full w-full flex-col justify-between bg-[#0a1022] px-3 py-3 text-slate-100"
    >
      <div>
        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
          Workflow
        </p>
        <ol className="mt-2 space-y-2">
          {developmentWorkflowSteps.map((step, idx) => (
            <li
              key={step.id}
              className="flex items-start gap-2 rounded-md border border-white/10 bg-[#121a35]/85 px-2 py-1.5"
            >
              <CheckCircle2
                className="mt-0.5 h-3 w-3 shrink-0 text-indigo-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold leading-tight text-white">
                  {idx + 1}. {step.label}
                </p>
                <p className="mt-0.5 text-[8.5px] leading-snug text-slate-300">
                  {step.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
