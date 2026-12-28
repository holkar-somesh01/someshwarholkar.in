import "@/styles/footer.css";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import {
  GitHubGlyph,
  InstagramGlyph,
  LinkedInGlyph,
} from "@/components/ui/SocialIcons";
import { CopyrightYear } from "@/components/layout/CopyrightYear";
import { ElevatorCallButton } from "@/components/layout/ElevatorCallButton";
import { ElevatorFloorIndicator } from "@/components/layout/ElevatorFloorIndicator";
import { profileConfig } from "@/config/profile.config";

const NAV_ITEMS = [
  { label: "Home", href: "/#hero", showArrow: false },
  { label: "About", href: "/#about", showArrow: false },
  { label: "My Work", href: "/#portfolio", showArrow: false },
  { label: "Services", href: "/#services", showArrow: false },
  { label: "Contact", href: "/#contact", showArrow: true },
] as const;

const SOCIAL_ITEMS = [
  {
    label: "LinkedIn",
    href: profileConfig.social.linkedin,
    external: true,
    Icon: LinkedInGlyph,
  },
  {
    label: "GitHub",
    href: profileConfig.social.github,
    external: true,
    Icon: GitHubGlyph,
  },
  {
    label: "WhatsApp",
    href: profileConfig.social.whatsapp,
    external: true,
    Icon: MessageCircle,
  },
  {
    label: "Email",
    href: `mailto:${profileConfig.email}`,
    external: false,
    Icon: Mail,
  },
  {
    label: "Instagram",
    href: profileConfig.social.instagram,
    external: true,
    Icon: InstagramGlyph,
  },
] as const;

function BrassNavigationPlate({
  compact = false,
}: {
  readonly compact?: boolean;
}) {
  return (
    <nav
      aria-label="Footer navigation"
      className={`elevator-nav-plate flex w-full items-center ${
        compact ? "px-3 py-2.5" : "h-full px-[2.2%]"
      }`}
    >
      <span aria-hidden="true" className="elevator-screw elevator-screw--tl" />
      <span aria-hidden="true" className="elevator-screw elevator-screw--tr" />
      <span aria-hidden="true" className="elevator-screw elevator-screw--bl" />
      <span aria-hidden="true" className="elevator-screw elevator-screw--br" />

      <ul
        className={`flex w-full items-center ${
          compact
            ? "flex-wrap justify-center gap-x-4 gap-y-1.5"
            : "h-full flex-nowrap justify-between"
        }`}
      >
        {NAV_ITEMS.map((item, idx) => (
          <li
            key={item.href}
            className={`flex items-center ${
              !compact && idx < NAV_ITEMS.length - 1
                ? "h-[52%] flex-1 justify-center border-r border-[#d6b376]/35"
                : !compact
                ? "h-[52%] flex-1 justify-center"
                : ""
            }`}
          >
            <Link
              href={item.href}
              className={`inline-flex items-center gap-1 whitespace-nowrap px-2 font-display font-semibold tracking-[-0.01em] text-[#f5efe2] transition-colors hover:text-[#d8b4fe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                compact
                  ? "min-h-[38px] text-[14px]"
                  : "text-[clamp(12px,1.15vw,25px)]"
              }`}
            >
              <span>{item.label}</span>
              {item.showArrow && (
                <ArrowUpRight
                  className={
                    compact
                      ? "h-3.5 w-3.5 text-[#f5efe2]/85"
                      : "h-[0.88em] w-[0.88em] text-[#f5efe2]/85"
                  }
                  aria-hidden="true"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SocialRow({ compact = false }: { readonly compact?: boolean }) {
  return (
    <ul
      aria-label="Social media profiles"
      className={`flex flex-wrap items-center ${
        compact ? "gap-x-4 gap-y-2" : "flex-nowrap gap-x-[clamp(10px,1.2vw,24px)]"
      }`}
    >
      {SOCIAL_ITEMS.map(({ label, href, external, Icon }, idx) => (
        <li
          key={label}
          className={`flex items-center ${
            !compact && idx < SOCIAL_ITEMS.length - 1
              ? "border-r border-[#10132f]/20 pr-[clamp(10px,1.2vw,24px)] dark:border-white/22"
              : ""
          }`}
        >
          <a
            href={href}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className={`group inline-flex items-center gap-2 whitespace-nowrap font-medium text-[#1b2136] transition-colors hover:text-[#6d28d9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 dark:text-[#edf0f7] dark:hover:text-[#d8b4fe] dark:focus-visible:outline-violet-400 ${
              compact
                ? "min-h-[36px] text-[13.5px]"
                : "text-[clamp(11.5px,1vw,21px)]"
            }`}
          >
            <Icon
              className={`shrink-0 text-[#1b2136] transition-colors group-hover:text-[#6d28d9] dark:text-white dark:group-hover:text-[#d8b4fe] ${
                compact ? "h-4 w-4" : "h-[1.08em] w-[1.08em]"
              }`}
              aria-hidden="true"
            />
            <span>{label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Studio Elevator Footer (#site-footer):
 * Closely matched to the approved 2172×724 (~3:1) reference mockup using the
 * real metallic handwritten signature PNG, brushed-bronze wall-mounted nav
 * plate, dynamic LED floor indicator, and transparent Back to top call plate.
 */
export function Footer() {
  return (
    <footer
      id="site-footer"
      className="relative w-full overflow-x-clip bg-[#f3ede6] text-[#10132f] dark:bg-[#0e1120] dark:text-[#f4ede0]"
    >
      {/* Subtle 14px theme-matched top seam blend */}
      <div
        aria-hidden="true"
        className="elevator-footer-seam pointer-events-none absolute inset-x-0 top-0 z-10 h-3.5"
      />
      {/* ================================================================== */}
      {/* Desktop (>= 1024px): Exact 3:1 Studio Elevator Scene Coordinates   */}
      {/* ================================================================== */}
      <div
        className="relative hidden w-full lg:block"
        style={{ aspectRatio: "2000 / 666" }}
      >
        <div
          aria-hidden="true"
          className="elevator-footer-bg pointer-events-none absolute inset-0 z-0"
        />

        {/* Metallic handwritten signature PNG directly beneath the warm wall light */}
        <div
          className="absolute z-20"
          style={{
            left: "10%",
            top: "9%",
            width: "38%",
          }}
        >
          <span className="sr-only">{profileConfig.displayName}</span>
          <Image
            src="/images/footer/signature.webp"
            alt={`${profileConfig.displayName} metallic signature`}
            width={1200}
            height={400}
            loading="lazy"
            sizes="38vw"
            className="h-auto w-full object-contain"
          />
        </div>

        {/* Professional role (scaled responsively from ~40px @ 2172px) */}
        <p
          className="absolute z-20 font-display font-bold leading-none tracking-[-0.02em] text-[#10132f] dark:text-white"
          style={{
            left: "14%",
            top: "33%",
            fontSize: "clamp(16px, 1.85vw, 41px)",
          }}
        >
          {profileConfig.title}
        </p>

        {/* Description (scaled responsively from ~26px @ 2172px) */}
        <p
          className="absolute z-20 font-normal leading-none text-[#464e62] dark:text-[#d6dbe8]"
          style={{
            left: "14%",
            top: "40%",
            fontSize: "clamp(11px, 1.2vw, 26px)",
          }}
        >
          Web, mobile and custom software.
        </p>

        {/* Wall-mounted dark brushed bronze navigation plate */}
        <div
          className="absolute z-20"
          style={{
            left: "10%",
            top: "49%",
            width: "47.5%",
            height: "13%",
          }}
        >
          <BrassNavigationPlate />
        </div>

        {/* Compact horizontal social links row */}
        <div
          className="absolute z-20"
          style={{
            left: "11%",
            top: "68%",
          }}
        >
          <SocialRow />
        </div>

        {/* Dynamic copyright positioned neatly above the wooden floor */}
        <p
          className="absolute z-20 font-normal leading-none text-[#525b70] dark:text-[#b8bfcf]"
          style={{
            left: "11%",
            top: "82%",
            fontSize: "clamp(10px, 0.85vw, 18px)",
          }}
        >
          © <CopyrightYear /> {profileConfig.displayName}. All rights reserved.
        </p>

        {/* Dynamic Digital Floor Indicator inside blank housing above elevator */}
        <div
          className="absolute z-20"
          style={{
            left: "73.2%",
            top: "3.6%",
            width: "7.4%",
            height: "6.4%",
          }}
        >
          <ElevatorFloorIndicator />
        </div>

        {/* Physical bronze Back to top call plate mounted beside the elevator */}
        <div
          className="absolute z-20"
          style={{
            left: "88.3%",
            top: "22%",
            width: "7.2%",
          }}
        >
          <ElevatorCallButton />
        </div>
      </div>

      {/* ================================================================== */}
      {/* Mobile & Tablet (< 1024px): Dedicated Compact Studio Composition   */}
      {/* ================================================================== */}
      <div className="lg:hidden">
        <div className="mx-auto max-w-[680px] space-y-5 px-4 pt-12 pb-6 sm:px-6 sm:pt-14">
          {/* Signature PNG + role & description */}
          <div>
            <span className="sr-only">{profileConfig.displayName}</span>
            <div className="w-[82%] max-w-[340px]">
              <Image
                src="/images/footer/signature.webp"
                alt={`${profileConfig.displayName} metallic signature`}
                width={1200}
                height={400}
                loading="lazy"
                sizes="(max-width: 639px) 82vw, 340px"
                className="h-auto w-full object-contain"
              />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-[#10132f] dark:text-white sm:text-2xl">
              {profileConfig.title}
            </p>
            <p className="mt-1 text-sm text-[#464e62] dark:text-[#d6dbe8] sm:text-base">
              Web, mobile and custom software.
            </p>
          </div>

          {/* Wall-mounted navigation plate */}
          <BrassNavigationPlate compact />

          {/* Social links */}
          <SocialRow compact />
        </div>

        {/* Compact elevator scene with indicator + call button */}
        <div className="elevator-mobile-scene-bg relative mx-auto mt-2 flex min-h-[250px] w-full items-center justify-end gap-5 px-4 py-8 sm:min-h-[280px] sm:gap-7 sm:px-8">
          <div className="relative z-10 flex flex-col items-center gap-2">
            <div className="h-7 w-20 rounded-[3px] border border-white/15 bg-black p-0.5">
              <ElevatorFloorIndicator />
            </div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#f4ede0] [text-shadow:0_1px_3px_rgba(0,0,0,0.75)]">
              Current Floor
            </p>
          </div>

          <div className="relative z-10 w-[86px] sm:w-[98px]">
            <ElevatorCallButton />
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-[#10132f]/10 bg-[#eae4dc] px-4 py-5 text-center dark:border-white/10 dark:bg-[#0b0e1a] sm:px-6">
          <p className="text-[12px] text-[#525b70] dark:text-[#b8bfcf]">
            © <CopyrightYear /> {profileConfig.displayName}. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
