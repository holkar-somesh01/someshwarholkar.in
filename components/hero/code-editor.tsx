"use client";

import type { ReactNode } from "react";
import type { CodeLanguage } from "@/types/coding.types";

interface CodeEditorProps {
  code: string;
  language: CodeLanguage;
  showCursor: boolean;
  compact?: boolean;
}

/**
 * Lightweight, zero-dependency syntax tokenizer for HTML and CSS lines.
 * Safe React rendering (no dangerouslySetInnerHTML).
 */
function renderHtmlLine(line: string, lineIndex: number): ReactNode {
  const parts: ReactNode[] = [];
  const tokenRegex = /(<\/?[\w-]+|\/?>|[\w-]+=(?:"[^"]*")|"[^"]*")/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(line);
  let partIdx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`t-${lineIndex}-${partIdx++}`} className="text-slate-100">
          {line.slice(lastIndex, match.index)}
        </span>
      );
    }

    const token = match[0];
    if (token.startsWith("<") || token === ">" || token === "/>") {
      parts.push(
        <span key={`tag-${lineIndex}-${partIdx++}`} className="text-indigo-300">
          {token}
        </span>
      );
    } else if (token.includes("=")) {
      const eq = token.indexOf("=");
      parts.push(
        <span key={`attr-${lineIndex}-${partIdx++}`}>
          <span className="text-sky-300">{token.slice(0, eq)}</span>
          <span className="text-slate-400">=</span>
          <span className="text-emerald-300">{token.slice(eq + 1)}</span>
        </span>
      );
    } else {
      parts.push(
        <span key={`val-${lineIndex}-${partIdx++}`} className="text-emerald-300">
          {token}
        </span>
      );
    }

    lastIndex = match.index + token.length;
    match = tokenRegex.exec(line);
  }

  if (lastIndex < line.length) {
    parts.push(
      <span key={`end-${lineIndex}-${partIdx}`} className="text-slate-100">
        {line.slice(lastIndex)}
      </span>
    );
  }

  return parts;
}

function renderCssLine(line: string): ReactNode {
  const trimmed = line.trim();
  if (!trimmed) return " ";

  if (trimmed.endsWith("{")) {
    return <span className="text-indigo-300">{line}</span>;
  }
  if (trimmed === "}") {
    return <span className="text-slate-400">{line}</span>;
  }

  const colonIndex = line.indexOf(":");
  if (colonIndex !== -1) {
    const property = line.slice(0, colonIndex);
    const rest = line.slice(colonIndex + 1);
    return (
      <>
        <span className="text-sky-300">{property}</span>
        <span className="text-slate-400">:</span>
        <span className="text-amber-200">{rest}</span>
      </>
    );
  }

  return <span className="text-slate-200">{line}</span>;
}

export function CodeEditor({
  code,
  language,
  showCursor,
  compact = false,
}: CodeEditorProps) {
  const lines = code.length > 0 ? code.split("\n") : [""];

  return (
    <pre
      className={`m-0 font-mono text-slate-100 ${
        compact
          ? "overflow-hidden text-[11px] leading-[1.48]"
          : "overflow-x-auto text-[12.5px] leading-[1.65] sm:text-[13.5px]"
      }`}
    >
      <code>
        {lines.map((line, index) => {
          const isLastLine = index === lines.length - 1;
          return (
            <div key={index} className="flex">
              {!compact && (
                <span
                  aria-hidden="true"
                  className="mr-4 inline-block w-5 shrink-0 select-none text-right text-slate-500"
                >
                  {index + 1}
                </span>
              )}
              <span
                className={
                  compact
                    ? "whitespace-pre-wrap break-words"
                    : "whitespace-pre"
                }
              >
                {language === "html"
                  ? renderHtmlLine(line, index)
                  : renderCssLine(line)}
                {isLastLine && showCursor && (
                  <span
                    aria-hidden="true"
                    className={`ml-[1px] inline-block bg-indigo-400 align-middle animate-cursor-blink ${
                      compact ? "h-[11px] w-[5px]" : "h-[15px] w-[7px]"
                    }`}
                  />
                )}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
}
