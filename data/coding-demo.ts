import type { CodingCheckpoint } from "@/types/coding.types";

/**
 * Trusted, predefined HTML & CSS demonstration source (NOVA. miniature landing page).
 * Single source of truth: the exact HTML string shown in the laptop code editor
 * is validated and rendered together with CSS_STYLESHEET inside the sandboxed iframe.
 */
const HTML_MARKUP = `<main class="nova">
  <nav class="nav">
    <b>NOVA.</b>
  </nav>
  <div class="orb"></div>
  <h1>Build something extraordinary.</h1>
  <p>Modern digital experiences for a better tomorrow.</p>
  <button>Get Started</button>
  <ul class="tags">
    <li>Fast</li>
    <li>Secure</li>
    <li>Responsive</li>
  </ul>
</main>`;

const CSS_STYLESHEET = `:root {
  --nova-page-bg: #070b18;
  --nova-bg:
    radial-gradient(circle at 84% 18%, rgba(168, 85, 247, 0.34), transparent 44%),
    radial-gradient(circle at 18% 82%, rgba(99, 102, 241, 0.28), transparent 48%),
    linear-gradient(160deg, #070b18 0%, #0e1530 58%, #16183b 100%);
  --nova-heading: #ffffff;
  --nova-text: #f8fafc;
  --nova-muted: #cbd5e1;
  --nova-border: rgba(148, 163, 184, 0.16);
  --nova-divider: rgba(148, 163, 184, 0.14);
  --nova-orb-opacity: 0.26;
  --nova-btn-bg: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  --nova-btn-shadow: 0 8px 20px -10px rgba(99, 102, 241, 0.85);
  --nova-pill-bg: rgba(129, 140, 248, 0.14);
  --nova-pill-border: rgba(129, 140, 248, 0.28);
  --nova-pill-text: #e0e7ff;
}

:root[data-theme="light"] {
  --nova-page-bg: #f8fafc;
  --nova-bg:
    radial-gradient(circle at 84% 18%, rgba(139, 92, 246, 0.16), transparent 46%),
    radial-gradient(circle at 18% 82%, rgba(99, 102, 241, 0.14), transparent 50%),
    linear-gradient(160deg, #f8fafc 0%, #eef2ff 58%, #e8edff 100%);
  --nova-heading: #0f172a;
  --nova-text: #101421;
  --nova-muted: #475569;
  --nova-border: rgba(15, 23, 42, 0.1);
  --nova-divider: rgba(15, 23, 42, 0.1);
  --nova-orb-opacity: 0.18;
  --nova-btn-bg: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  --nova-btn-shadow: 0 8px 20px -10px rgba(79, 70, 229, 0.55);
  --nova-pill-bg: rgba(99, 102, 241, 0.1);
  --nova-pill-border: rgba(99, 102, 241, 0.24);
  --nova-pill-text: #3730a3;
}

html, body {
  margin: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--nova-page-bg);
  color: var(--nova-text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}

.nova {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: clamp(14px, 6.5%, 26px);
  background: var(--nova-bg);
  overflow: hidden;
}

.nav {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--nova-border);
}

.nav b {
  font-size: clamp(11px, 4.4vw, 15px);
  font-weight: 800;
  letter-spacing: 0.12em;
  color: var(--nova-text);
}

.orb {
  position: absolute;
  top: 18%;
  right: -12%;
  width: clamp(92px, 44vw, 160px);
  height: clamp(92px, 44vw, 160px);
  border-radius: 999px;
  background: conic-gradient(from 140deg, #6366f1, #a855f7, #38bdf8, #6366f1);
  opacity: var(--nova-orb-opacity);
  filter: blur(18px);
  pointer-events: none;
}

h1 {
  position: relative;
  z-index: 2;
  margin: auto 0 6px;
  font-size: clamp(20px, 8.8vw, 31px);
  font-weight: 800;
  line-height: 1.06;
  letter-spacing: -0.03em;
  color: var(--nova-heading);
}

p {
  position: relative;
  z-index: 2;
  margin: 0 0 12px;
  max-width: 28ch;
  font-size: clamp(10.5px, 4.3vw, 13.5px);
  line-height: 1.42;
  color: var(--nova-muted);
}

button {
  position: relative;
  z-index: 2;
  align-self: flex-start;
  border: 0;
  border-radius: 8px;
  padding: clamp(7px, 3vw, 10px) clamp(13px, 5.2vw, 18px);
  background: var(--nova-btn-bg);
  color: #ffffff;
  font-size: clamp(10.5px, 4.2vw, 13px);
  font-weight: 700;
  letter-spacing: 0.01em;
  box-shadow: var(--nova-btn-shadow);
}

.tags {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  list-style: none;
  margin: 12px 0 0;
  padding: 10px 0 0;
  border-top: 1px solid var(--nova-divider);
}

.tags li {
  border-radius: 999px;
  padding: 3px 8px;
  background: var(--nova-pill-bg);
  border: 1px solid var(--nova-pill-border);
  font-size: clamp(8.5px, 3.4vw, 11px);
  font-weight: 600;
  color: var(--nova-pill-text);
}`;

const PREVIEW_HTML_EMPTY = `<div class="placeholder">Waiting for code…</div>`;
const PREVIEW_CSS_EMPTY = `html, body {
  margin: 0;
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  background: #070b18;
  color: #94a3b8;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 12px;
}`;

export const codingCheckpoints: readonly CodingCheckpoint[] = [
  {
    id: "html-markup",
    label: "index.html",
    statusMessage: "Coding...",
    language: "html",
    codeChunk: HTML_MARKUP,
    pauseAfterMs: 0,
    previewHtml: HTML_MARKUP,
    previewCss: CSS_STYLESHEET,
    triggerBuild: true,
  },
];

export const INITIAL_PREVIEW_SNAPSHOT = {
  html: PREVIEW_HTML_EMPTY,
  css: PREVIEW_CSS_EMPTY,
} as const;

export const FULL_HTML_SOURCE = HTML_MARKUP;
export const FULL_CSS_SOURCE = CSS_STYLESHEET;

export interface DemoValidationResult {
  readonly valid: boolean;
  readonly reason?: string;
}

/**
 * Lightweight integrity and safety check executed on the trusted demo source
 * during the auto-save step before creating the sandboxed preview document.
 */
export function validateDemoSource(
  html: string,
  css: string
): DemoValidationResult {
  const trimmedHtml = html.trim();
  const trimmedCss = css.trim();
  if (!trimmedHtml || !trimmedCss) {
    return { valid: false, reason: "Source code is empty." };
  }

  const forbidden = /<\s*script\b|javascript:|on[a-z]+\s*=/i;
  if (forbidden.test(trimmedHtml)) {
    return { valid: false, reason: "Executable scripts are not permitted." };
  }

  const requiredPairs: readonly [string, string][] = [
    ["<main", "</main>"],
    ["<nav", "</nav>"],
    ["<h1>", "</h1>"],
    ["<p>", "</p>"],
    ["<button>", "</button>"],
    ["<ul", "</ul>"],
  ];
  for (const [openTag, closeTag] of requiredPairs) {
    if (!trimmedHtml.includes(openTag) || !trimmedHtml.includes(closeTag)) {
      return { valid: false, reason: "Incomplete landing page markup." };
    }
  }

  return { valid: true };
}

/**
 * Generates an isolated, zero-script srcDoc HTML document with a strict
 * Content Security Policy for the sandboxed preview iframe.
 */
export function buildPreviewSrcDoc(
  html: string,
  css: string,
  theme: "dark" | "light" = "dark"
): string {
  const safeTheme = theme === "light" ? "light" : "dark";
  return `<!doctype html>
<html lang="en" data-theme="${safeTheme}">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>NOVA. — Live Output Preview</title>
<style>
*, *::before, *::after { box-sizing: border-box; }
${css}
</style>
</head>
<body>
${html}
</body>
</html>`;
}
