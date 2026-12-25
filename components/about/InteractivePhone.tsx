"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, Download, Mail, MessageCircle } from "lucide-react";
import { portfolioConfig } from "@/config/portfolio.config";
import {
  PHONE_SCREEN_CALIBRATION,
  socialProfileConfig,
  type PhoneScreenQuad,
} from "@/config/social-profile.config";
import { solveScreenHomography } from "@/components/hero/laptop-screen";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface ProjectedPhoneState {
  readonly transform: string;
  readonly isCompact: boolean;
}

function projectPhoneQuad(
  quad: PhoneScreenQuad,
  stageW: number,
  stageH: number
): ProjectedPhoneState | null {
  if (stageW < 1024 || stageH <= 0) return null;

  const { sourceWidth, sourceHeight, virtualWidth, virtualHeight } =
    PHONE_SCREEN_CALIBRATION;
  const scale = Math.max(stageW / sourceWidth, stageH / sourceHeight);
  const offsetX = sourceWidth * scale - stageW;
  const offsetY = sourceHeight * scale - stageH;

  const mapPt = (pt: { x: number; y: number }) => ({
    x: (pt.x * sourceWidth * scale - offsetX) / stageW,
    y: (pt.y * sourceHeight * scale - offsetY) / stageH,
  });

  const mappedQuad: PhoneScreenQuad = {
    topLeft: mapPt(quad.topLeft),
    topRight: mapPt(quad.topRight),
    bottomRight: mapPt(quad.bottomRight),
    bottomLeft: mapPt(quad.bottomLeft),
  };

  const minX = Math.min(mappedQuad.topLeft.x, mappedQuad.bottomLeft.x);
  const maxX = Math.max(mappedQuad.topRight.x, mappedQuad.bottomRight.x);
  const minY = Math.min(mappedQuad.topLeft.y, mappedQuad.topRight.y);
  const maxY = Math.max(mappedQuad.bottomLeft.y, mappedQuad.bottomRight.y);
  if (maxX <= 0 || minX >= 1 || maxY <= 0 || minY >= 1) {
    return null;
  }

  const transform = solveScreenHomography(
    mappedQuad,
    stageW,
    stageH,
    virtualWidth,
    virtualHeight
  );
  if (!transform) return null;

  const approxPixelW = (maxX - minX) * stageW;
  return {
    transform,
    isCompact: approxPixelW < 190,
  };
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.5 10.2h2.2v6.6H7.5v-6.6Zm1.1-3.3a1.28 1.28 0 1 1 0 2.56 1.28 1.28 0 0 1 0-2.56Zm2.9 3.3h2.1v.9h.03c.3-.56 1.02-1.15 2.1-1.15 2.24 0 2.66 1.48 2.66 3.4v3.45h-2.2v-3.06c0-.73-.01-1.67-1.02-1.67-1.02 0-1.18.8-1.18 1.62v3.11H11.5v-6.6Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0 fill-white" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="ig-phone-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F58529" />
          <stop offset="45%" stopColor="#DD2A7B" />
          <stop offset="100%" stopColor="#515BD4" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="url(#ig-phone-grad)" />
      <rect
        x="5.5"
        y="5.5"
        width="13"
        height="13"
        rx="4"
        fill="none"
        stroke="#fff"
        strokeWidth="1.7"
      />
      <circle cx="12" cy="12" r="3" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="15.8" cy="8.2" r="1" fill="#fff" />
    </svg>
  );
}

export interface SocialActionItem {
  readonly id: "linkedin" | "github" | "instagram" | "whatsapp" | "email";
  readonly label: string;
  readonly href?: string;
  readonly external?: boolean;
  readonly icon: React.ReactNode;
}

/**
 * Ordered list of all required smartphone social actions.
 * Missing URLs remain visible as disabled placeholders (no fake URLs or href="#").
 */
export function getAllSocialActions(): SocialActionItem[] {
  return [
    {
      id: "linkedin",
      label: "LinkedIn",
      href: socialProfileConfig.linkedin || undefined,
      external: true,
      icon: <LinkedInIcon />,
    },
    {
      id: "github",
      label: "GitHub",
      href: socialProfileConfig.github || undefined,
      external: true,
      icon: <GitHubIcon />,
    },
    {
      id: "instagram",
      label: "Instagram",
      href: socialProfileConfig.instagram || undefined,
      external: true,
      icon: <InstagramIcon />,
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      href: socialProfileConfig.whatsapp || undefined,
      external: true,
      icon: (
        <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] bg-[#25D366]">
          <MessageCircle
            className="h-3 w-3 text-white"
            aria-hidden="true"
            strokeWidth={2.3}
          />
        </span>
      ),
    },
    {
      id: "email",
      label: "Email",
      href: socialProfileConfig.email
        ? `mailto:${socialProfileConfig.email}`
        : undefined,
      icon: (
        <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] bg-[#EA4335]">
          <Mail className="h-3 w-3 text-white" aria-hidden="true" strokeWidth={2.2} />
        </span>
      ),
    },
  ];
}

export function getConfiguredSocialActions(): SocialActionItem[] {
  return getAllSocialActions().filter((item) => Boolean(item.href));
}

interface InteractivePhoneProps {
  deskStageRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Homography-mapped live social profile rendered directly inside the physical
 * smartphone screen baked into the About desk background image.
 * Preserves the exact calibrated 4-corner perspective and deep-navy aesthetic.
 */
export function InteractivePhone({ deskStageRef }: InteractivePhoneProps) {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const [projected, setProjected] = useState<ProjectedPhoneState | null>(null);

  const activeQuad =
    mounted && resolvedTheme === "light"
      ? PHONE_SCREEN_CALIBRATION.light
      : PHONE_SCREEN_CALIBRATION.dark;

  useEffect(() => {
    const el = deskStageRef.current;
    if (!el) return undefined;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setProjected(projectPhoneQuad(activeQuad, rect.width, rect.height));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [activeQuad, deskStageRef]);

  if (!projected) return null;

  const actions = getAllSocialActions();
  const resumeUrl = socialProfileConfig.resumeUrl || undefined;
  const { virtualWidth, virtualHeight } = PHONE_SCREEN_CALIBRATION;

  return (
    <div
      aria-label="Someshwar Holkar social profile display"
      className="pointer-events-auto absolute left-0 top-0 z-20 hidden overflow-hidden rounded-[28px] bg-[#080e20] text-slate-100 shadow-[inset_0_0_0_1px_rgba(129,140,248,0.16),0_0_24px_rgba(99,102,241,0.16)] lg:flex lg:flex-col"
      style={{
        width: `${virtualWidth}px`,
        height: `${virtualHeight}px`,
        transformOrigin: "0 0",
        transform: projected.transform,
        backgroundImage:
          "radial-gradient(ellipse 90% 55% at 50% 8%, rgba(99,102,241,0.18) 0%, rgba(8,14,32,0) 68%), linear-gradient(180deg, #0b1229 0%, #070c1b 100%)",
      }}
    >
      {/* Subtle top camera notch */}
      <div
        aria-hidden="true"
        className="mx-auto mt-2 h-2.5 w-11 shrink-0 rounded-full bg-black/85"
      />

      <div className="flex flex-1 flex-col items-center justify-between px-3.5 pb-3.5 pt-2.5">
        {/* Compact profile header */}
        <div className="flex w-full flex-col items-center text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#818cf8] bg-[#0c1430] shadow-[0_0_16px_rgba(129,140,248,0.25)]">
            <span className="about-font-display text-base font-bold tracking-[0.04em] text-[#a5b4fc]">
              SH
            </span>
          </div>

          <p className="about-font-display mt-2 text-[15px] font-bold leading-tight tracking-[-0.01em] text-white">
            {portfolioConfig.name}
          </p>
          <p className="mt-0.5 text-[8.5px] font-medium leading-snug text-slate-300">
            {portfolioConfig.role}
          </p>

          <div
            aria-hidden="true"
            className="mt-2.5 h-px w-full bg-[#818cf8]/30"
          />
        </div>

        {/* Complete ordered social links (missing URLs rendered disabled) */}
        <div className="my-2 flex w-full flex-col gap-1.5">
          {actions.map((item) => {
            const inner = (
              <>
                <span className="flex min-w-0 items-center gap-2.5">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 shrink-0 ${
                    item.href
                      ? "text-[#818cf8] transition-transform group-hover:translate-x-[1px] group-hover:-translate-y-[1px] motion-reduce:transition-none"
                      : "text-slate-500"
                  }`}
                  aria-hidden="true"
                />
              </>
            );

            if (item.href) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="group flex h-[36px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#121a35]/95 px-2.5 text-left text-[11.5px] font-medium text-slate-100 outline-none transition-colors hover:border-[#818cf8]/50 hover:bg-[#1a2548] focus-visible:ring-2 focus-visible:ring-[#818cf8] motion-reduce:transition-none"
                >
                  {inner}
                </a>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                disabled
                aria-disabled="true"
                title={`${item.label} URL not configured yet`}
                className="flex h-[36px] w-full cursor-not-allowed items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#10172e]/75 px-2.5 text-left text-[11.5px] font-medium text-slate-400 opacity-75"
              >
                {inner}
              </button>
            );
          })}
        </div>

        {/* Primary Download Resume button */}
        {resumeUrl ? (
          <a
            href={resumeUrl}
            download
            className="inline-flex h-[38px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#8c9eff] px-3 text-[11.5px] font-bold text-[#0b1022] outline-none transition-colors hover:bg-[#a5b4fc] focus-visible:ring-2 focus-visible:ring-white motion-reduce:transition-none"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Resume</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Resume file not configured yet"
            className="inline-flex h-[38px] w-full shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-lg bg-[#8c9eff]/55 px-3 text-[11.5px] font-bold text-[#0b1022]/75 opacity-80"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Resume</span>
          </button>
        )}
      </div>

      {/* Subtle bottom home indicator */}
      <div
        aria-hidden="true"
        className="mx-auto mb-1.5 h-[3px] w-16 shrink-0 rounded-full bg-white/30"
      />
    </div>
  );
}
