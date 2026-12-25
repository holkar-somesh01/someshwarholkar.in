"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { X } from "lucide-react";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;
import { CodeEditor } from "@/components/hero/code-editor";
import {
  buildPreviewSrcDoc,
  FULL_CSS_SOURCE,
  FULL_HTML_SOURCE,
} from "@/data/coding-demo";
import type { CodeLanguage } from "@/types/coding.types";

interface InspectDemoDialogProps {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  typedHtml: string;
  showCursor: boolean;
  isSourceValid: boolean;
  showOutput: boolean;
  previewHtml: string;
  previewCss: string;
}

/**
 * Accessible optional modal dialog (`<dialog closedby="any">`) allowing visitors
 * on small mobile screens (or desktop) to inspect the exact same HTML/CSS source
 * and sandboxed live preview rendered inside the robot's physical laptop.
 */
export function InspectDemoDialog({
  dialogRef,
  typedHtml,
  showCursor,
  isSourceValid,
  showOutput,
  previewHtml,
  previewCss,
}: InspectDemoDialogProps) {
  const [activeFile, setActiveFile] = useState<CodeLanguage>("html");
  const titleId = "inspect-demo-dialog-title";
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const demoTheme: "dark" | "light" =
    mounted && resolvedTheme === "light" ? "light" : "dark";

  // Light-dismiss fallback for browsers without native `<dialog closedby="any">`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, [dialogRef]);

  const srcDoc = useMemo(
    () =>
      buildPreviewSrcDoc(
        showOutput && isSourceValid ? previewHtml : FULL_HTML_SOURCE,
        showOutput && isSourceValid ? previewCss : FULL_CSS_SOURCE,
        demoTheme
      ),
    [demoTheme, isSourceValid, previewCss, previewHtml, showOutput]
  );

  const displayedCode =
    activeFile === "html"
      ? typedHtml.length > 0
        ? typedHtml
        : FULL_HTML_SOURCE
      : FULL_CSS_SOURCE;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      className="m-auto w-[min(94vw,860px)] max-w-none overflow-hidden rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
        <h2 id={titleId} className="text-sm font-semibold text-foreground sm:text-base">
          Laptop Code &amp; Live Output
        </h2>
        <form method="dialog">
          <button
            type="submit"
            autoFocus
            aria-label="Close code and preview dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-accent-soft"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>

      <div className="grid max-h-[78dvh] grid-cols-1 overflow-auto md:grid-cols-2">
        <div className="flex flex-col bg-[#0f1422] md:border-r md:border-border">
          <div className="flex items-center gap-1 border-b border-slate-700/70 bg-[#161c2e] px-3 py-2">
            <button
              type="button"
              onClick={() => setActiveFile("html")}
              aria-pressed={activeFile === "html"}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                activeFile === "html"
                  ? "bg-[#242e4d] text-indigo-300"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              index.html
            </button>
            <button
              type="button"
              onClick={() => setActiveFile("css")}
              aria-pressed={activeFile === "css"}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                activeFile === "css"
                  ? "bg-[#242e4d] text-indigo-300"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              styles.css
            </button>
          </div>
          <div className="max-h-[320px] flex-1 overflow-auto p-4 md:max-h-[420px]">
            <CodeEditor
              code={displayedCode}
              language={activeFile}
              showCursor={activeFile === "html" && showCursor}
            />
          </div>
        </div>

        <div className="flex flex-col bg-surface">
          <div className="flex items-center justify-between border-b border-border bg-surface-subtle px-4 py-2">
            <span className="font-mono text-xs font-medium text-muted">
              Rendered Output
            </span>
            <span className="text-[11px] font-medium text-muted">
              {showOutput ? "Matches laptop screen" : "Final output preview"}
            </span>
          </div>
          <iframe
            title="Expanded HTML and CSS live preview"
            sandbox=""
            srcDoc={srcDoc}
            className="h-[290px] w-full flex-1 border-0 md:h-auto md:min-h-[340px]"
          />
        </div>
      </div>
    </dialog>
  );
}
