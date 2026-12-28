"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Download, Mail, MessageCircle } from "lucide-react";
import { portfolioConfig } from "@/config/portfolio.config";
import { socialProfileConfig } from "@/config/social-profile.config";

const DESK_BG_WIDTH = 1672;
const DESK_BG_HEIGHT = 941;
const PHONE_BASE_LEFT = 832;
const PHONE_BASE_BOTTOM = 132;
const PHONE_BASE_WIDTH = 196;
const PHONE_IMG_W = 520;
const PHONE_IMG_H = 1013;

interface PhoneDeskBox {
  readonly left: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

function computePhoneDeskBox(
  stageW: number,
  stageH: number
): PhoneDeskBox | null {
  if (stageW < 1024 || stageH <= 0) return null;

  const scale = Math.max(stageW / DESK_BG_WIDTH, stageH / DESK_BG_HEIGHT);
  const width = Math.round(PHONE_BASE_WIDTH * scale);
  const height = Math.round((width * PHONE_IMG_H) / PHONE_IMG_W);

  return {
    left: Math.round(PHONE_BASE_LEFT * scale),
    bottom: Math.round(PHONE_BASE_BOTTOM * scale),
    width,
    height,
  };
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[15px] w-[15px] shrink-0"
      aria-hidden="true"
    >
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
    <span
      aria-hidden="true"
      className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] bg-[#181717]"
    >
      <svg viewBox="0 0 24 24" className="h-[11px] w-[11px] fill-white">
        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
      </svg>
    </span>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[15px] w-[15px] shrink-0"
      aria-hidden="true"
    >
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
      <circle
        cx="12"
        cy="12"
        r="3"
        fill="none"
        stroke="#fff"
        strokeWidth="1.7"
      />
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
        <span className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] bg-[#25D366]">
          <MessageCircle
            className="h-2.5 w-2.5 text-white"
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
        <span className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[4px] bg-[#EA4335]">
          <Mail
            className="h-2.5 w-2.5 text-white"
            aria-hidden="true"
            strokeWidth={2.2}
          />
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
 * Photorealistic smartphone mounted on its physical aluminum desk stand using
 * the supplied transparent WebP asset (`about-smartphone-stand.webp`).
 * All profile links and Resume download render as live clickable HTML inside
 * the actual screen aperture, clear of the camera notch and metal stand clips.
 */
export function InteractivePhone({ deskStageRef }: InteractivePhoneProps) {
  const [box, setBox] = useState<PhoneDeskBox | null>(null);

  useEffect(() => {
    const el = deskStageRef.current;
    if (!el) return undefined;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setBox(computePhoneDeskBox(rect.width, rect.height));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [deskStageRef]);

  if (!box) return null;

  const actions = getAllSocialActions();
  const resumeUrl = socialProfileConfig.resumeUrl || undefined;
  const screenScale = box.width / PHONE_BASE_WIDTH;

  return (
    <div
      aria-label="Someshwar Holkar social profile display"
      className="pointer-events-auto absolute z-20 hidden lg:block"
      style={{
        left: `${box.left}px`,
        bottom: `${box.bottom}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
      }}
    >
      {/* Subtle grounded contact shadow beneath the aluminum stand base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 left-[4%] right-[4%] h-4 rounded-full bg-[radial-gradient(ellipse_52%_60%_at_50%_50%,rgba(12,6,2,0.68)_0%,rgba(12,6,2,0.22)_58%,transparent_86%)]"
      />

      {/* Real transparent smartphone + metal desk stand frame */}
      <Image
        src="/images/about/about-smartphone-stand.webp"
        alt="Smartphone on metallic desk stand"
        width={PHONE_IMG_W}
        height={PHONE_IMG_H}
        loading="lazy"
        sizes="14vw"
        className="pointer-events-none relative z-10 h-full w-full select-none object-contain drop-shadow-[0_14px_20px_rgba(12,6,2,0.45)]"
      />

      {/* Live HTML social screen precisely clipped inside the PNG display aperture */}
      <div
        className="absolute z-20 overflow-hidden rounded-[12%]"
        style={{
          left: "10.2%",
          right: "10.2%",
          top: "1.6%",
          bottom: "17.4%",
          backgroundImage:
            "radial-gradient(ellipse 90% 55% at 50% 10%, rgba(99,102,241,0.22) 0%, rgba(8,14,32,0) 68%), linear-gradient(180deg, #0b1229 0%, #070c1b 100%)",
        }}
      >
        {/* Scaled logical content canvas keeping proportions sharp at all sizes */}
        <div
          className="flex origin-top-left flex-col items-center justify-between px-2.5 pb-2.5 pt-6 text-slate-100"
          style={{
            width: "156px",
            height: "310px",
            transform: `scale(${screenScale})`,
          }}
        >
          {/* Profile header (clears top Dynamic Island camera cutout) */}
          <div className="flex w-full flex-col items-center text-center">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#818cf8] bg-[#0c1430] shadow-[0_0_12px_rgba(129,140,248,0.28)]">
              <span className="about-font-display text-xs font-bold tracking-[0.04em] text-[#a5b4fc]">
                SH
              </span>
            </div>

            <p className="about-font-display mt-1.5 text-[12px] font-bold leading-tight tracking-[-0.01em] text-white">
              {portfolioConfig.name}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[7px] font-medium leading-tight text-slate-300">
              {portfolioConfig.role}
            </p>

            <div
              aria-hidden="true"
              className="mt-2 h-px w-full bg-[#818cf8]/30"
            />
          </div>

          {/* All configured social links */}
          <div className="my-1.5 flex w-full flex-col gap-1">
            {actions.map((item) => {
              const inner = (
                <>
                  <span className="flex min-w-0 items-center gap-2">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <ArrowUpRight
                    className={`h-3 w-3 shrink-0 ${
                      item.href
                        ? "text-[#818cf8] transition-transform group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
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
                    className="group flex h-[28px] w-full cursor-pointer items-center justify-between gap-1.5 rounded-md border border-white/10 bg-[#121a35]/95 px-2 text-left text-[9.5px] font-medium text-slate-100 outline-none transition-colors hover:border-[#818cf8]/55 hover:bg-[#1a2548] focus-visible:ring-1 focus-visible:ring-[#818cf8]"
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
                  className="flex h-[28px] w-full cursor-not-allowed items-center justify-between gap-1.5 rounded-md border border-white/[0.06] bg-[#10172e]/75 px-2 text-left text-[9.5px] font-medium text-slate-400 opacity-75"
                >
                  {inner}
                </button>
              );
            })}
          </div>

          {/* Resume download button */}
          {resumeUrl ? (
            <a
              href={resumeUrl}
              download
              className="inline-flex h-[28px] w-full shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md bg-[#8c9eff] px-2 text-[9px] font-bold text-[#0b1022] outline-none transition-colors hover:bg-[#a5b4fc] focus-visible:ring-1 focus-visible:ring-white"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Resume file not configured yet"
              className="inline-flex h-[28px] w-full shrink-0 cursor-not-allowed items-center justify-center gap-1 rounded-md bg-[#8c9eff]/55 px-2 text-[9px] font-bold text-[#0b1022]/75 opacity-80"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              <span>Download Resume</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
