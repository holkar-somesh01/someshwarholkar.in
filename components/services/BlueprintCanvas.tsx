"use client";

import { useState } from "react";
import type {
  BlueprintNodeKind,
  ProjectBlueprintConfig,
} from "@/config/project-blueprint.config";

interface BlueprintCanvasProps {
  readonly project: ProjectBlueprintConfig;
  readonly interactive?: boolean;
}

const NODE_STYLE: Record<BlueprintNodeKind, string> = {
  user: "border-cyan-300/70 bg-cyan-500/20 text-cyan-100",
  client: "border-indigo-300/70 bg-indigo-500/22 text-indigo-100",
  module: "border-sky-300/60 bg-sky-500/16 text-sky-100",
  integration: "border-amber-300/65 bg-amber-500/16 text-amber-100",
  backend: "border-emerald-300/65 bg-emerald-500/16 text-emerald-100",
  data: "border-violet-300/70 bg-violet-500/20 text-violet-100",
};

const NODE_ROLE: Record<BlueprintNodeKind, string> = {
  user: "Entry role initiating the workflow",
  client: "User-facing interface layer",
  module: "Core business feature module",
  integration: "External or automated service hook",
  backend: "Server logic and API orchestration",
  data: "Structured persistent data storage",
};

/**
 * Dark engineering blueprint diagram inside the 640×400 monitor canvas.
 * Uses crisp SVG connections with sequential CSS draw-in. When interactive,
 * clicking any node reveals its role strictly inside the monitor footer.
 */
export function BlueprintCanvas({
  project,
  interactive = false,
}: BlueprintCanvasProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const nodeMap = new Map(project.blueprintNodes.map((n) => [n.id, n]));
  const selectedNode = selectedNodeId
    ? nodeMap.get(selectedNodeId) ?? null
    : null;

  return (
    <div className="services-blueprint-grid flex h-full w-full flex-col bg-[#081326] text-slate-100">
      {/* Blueprint header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-cyan-300/20 bg-[#071020]/90 px-5">
        <div className="flex items-center gap-3">
          <span className="rounded border border-cyan-400/45 bg-cyan-500/15 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-[0.12em] text-cyan-300">
            Blueprint
          </span>
          <h4 className="text-[15px] font-black tracking-tight text-white">
            {project.name} Architecture
          </h4>
        </div>
        <span className="font-mono text-[9.5px] text-cyan-200/75">
          {project.userFlow.slice(0, 3).join(" → ")} …
        </span>
      </div>

      {/* Interactive SVG diagram layer + labeled nodes */}
      <div className="relative flex-1 overflow-hidden">
        <svg
          viewBox="0 0 640 290"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <marker
              id={`bp-arrow-${project.id}-${interactive ? "lg" : "sm"}`}
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="rgba(103, 232, 249, 0.72)" />
            </marker>
          </defs>
          {project.blueprintConnections.map((conn, idx) => {
            const from = nodeMap.get(conn.from);
            const to = nodeMap.get(conn.to);
            if (!from || !to) return null;

            const x1 = (from.x / 100) * 640;
            const y1 = (from.y / 100) * 290;
            const x2 = (to.x / 100) * 640;
            const y2 = (to.y / 100) * 290;
            const mx = (x1 + x2) / 2;

            return (
              <path
                key={`${conn.from}-${conn.to}`}
                d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke="rgba(103, 232, 249, 0.58)"
                strokeWidth="1.75"
                strokeDasharray="180"
                markerEnd={`url(#bp-arrow-${project.id}-${
                  interactive ? "lg" : "sm"
                })`}
                className="services-bp-path"
                style={{ animationDelay: `${idx * 110}ms` }}
              />
            );
          })}
        </svg>

        {project.blueprintNodes.map((node, idx) => {
          const isSelected = selectedNodeId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              disabled={!interactive}
              onClick={() =>
                setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
              }
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                animationDelay: `${idx * 80}ms`,
              }}
              className={`services-bp-node absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border px-2.5 py-1 text-[10.5px] font-bold shadow-[0_6px_14px_rgba(0,0,0,0.45)] transition-transform ${
                interactive ? "cursor-pointer hover:scale-105" : "cursor-default"
              } ${
                isSelected ? "ring-2 ring-cyan-200 ring-offset-1 ring-offset-[#081326]" : ""
              } ${NODE_STYLE[node.kind]}`}
            >
              {node.label}
            </button>
          );
        })}
      </div>

      {/* Footer module info or stack strip */}
      <div className="flex h-11 shrink-0 items-center justify-between border-t border-cyan-300/20 bg-[#071020]/90 px-5 text-[10px]">
        {selectedNode ? (
          <span className="truncate font-medium text-cyan-100">
            <strong className="text-cyan-300">{selectedNode.label}:</strong>{" "}
            {NODE_ROLE[selectedNode.kind]}
          </span>
        ) : (
          <span className="truncate font-medium text-slate-300">
            <strong className="text-cyan-300">Modules:</strong>{" "}
            {project.modules.slice(0, 4).join(" · ")}
          </span>
        )}
        <span className="ml-3 shrink-0 font-mono text-cyan-200/80">
          {project.technologies.slice(0, 3).join(" / ")}
        </span>
      </div>
    </div>
  );
}
