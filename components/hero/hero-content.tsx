"use client";

import { ArrowUpRight, BriefcaseBusiness, TrendingUp } from "lucide-react";
import { portfolioConfig } from "@/config/portfolio.config";
import { TypedHeadline } from "@/components/hero/typed-headline";

const HERO_DESCRIPTION =
  "Building websites, mobile apps, desktop software and TV applications that solve real business problems.";

const HERO_TYPED_STRINGS = [
  "I engineer the solution.",
  "I build modern websites.",
  "I develop mobile apps.",
  "I create desktop software.",
  "I build TV applications.",
  "I turn ideas into products.",
] as const;

const VALUE_PROPOSITIONS = [
  {
    title: "Built for your business.",
    subtitle: "Tailored to your needs.",
    Icon: BriefcaseBusiness,
  },
  {
    title: "Designed for growth.",
    subtitle: "Ready for what’s next.",
    Icon: TrendingUp,
  },
] as const;

interface HeroContentProps {
  onStartProjectFallback: () => void;
  onViewWork: () => void;
  showContactNotice: boolean;
}

export function HeroContent({
  onStartProjectFallback,
  onViewWork,
  showContactNotice,
}: HeroContentProps) {
  const contactDestination =
    portfolioConfig.contact?.href ??
    (portfolioConfig.contact?.email
      ? `mailto:${portfolioConfig.contact.email}`
      : portfolioConfig.contact?.phone
        ? `tel:${portfolioConfig.contact.phone}`
        : undefined);

  const projectsEnabled = portfolioConfig.navigation.some(
    (item) => item.id === "portfolio" && item.enabled
  );

  const primaryCtaClasses =
    "group inline-flex h-11 items-center gap-1.5 rounded-xl bg-cta px-6 text-[14.5px] font-bold tracking-[-0.01em] text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-[1px] hover:bg-cta-hover hover:shadow-[0_10px_24px_-10px_rgba(99,102,241,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0";

  const secondaryCtaClasses =
    "group inline-flex h-11 items-center gap-1.5 rounded-xl border border-foreground/15 bg-transparent px-6 text-[14.5px] font-bold tracking-[-0.01em] text-foreground transition-[border-color,background-color,transform] duration-200 hover:-translate-y-[1px] hover:border-accent/55 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0 dark:border-white/20";

  return (
    <div className="flex w-full max-w-[560px] flex-col items-start text-left">
      <p className="font-display text-[clamp(1.04rem,1.28vw,1.2rem)] font-bold leading-[1.3] tracking-[-0.02em] text-foreground">
        Hi, I&apos;m {portfolioConfig.name}.
      </p>

      <p className="mt-1 text-[clamp(0.95rem,1.08vw,1.05rem)] font-medium leading-[1.4] tracking-[-0.01em] text-accent">
        {portfolioConfig.role}
      </p>

      <div className="font-display mt-6 w-full text-[clamp(2.35rem,4.3vw,3.85rem)] font-black leading-[1.05] tracking-[-0.032em] text-foreground">
        <h1>
          <span className="block">{portfolioConfig.taglineLines[0]}</span>
          <span className="sr-only"> {portfolioConfig.taglineLines[1]}</span>
        </h1>
        <TypedHeadline
          strings={HERO_TYPED_STRINGS}
          fallbackText="I engineer the solution."
          className="mt-1.5 font-bold text-accent"
          typeSpeed={50}
          backSpeed={25}
          backDelay={2500}
          startDelay={500}
          cursorChar="|"
        />
      </div>

      <p className="mt-5 max-w-[44ch] text-[clamp(0.98rem,1.14vw,1.08rem)] font-normal leading-[1.6] tracking-[-0.005em] text-muted">
        {HERO_DESCRIPTION}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3.5">
        {contactDestination ? (
          <a href={contactDestination} className={primaryCtaClasses}>
            <span>Start a project</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]"
              aria-hidden="true"
            />
          </a>
        ) : (
          <button
            type="button"
            onClick={onStartProjectFallback}
            className={primaryCtaClasses}
          >
            <span>Start a project</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]"
              aria-hidden="true"
            />
          </button>
        )}

        {projectsEnabled ? (
          <a href="#portfolio" className={secondaryCtaClasses}>
            <span>View my work</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]"
              aria-hidden="true"
            />
          </a>
        ) : (
          <button
            type="button"
            onClick={onViewWork}
            className={secondaryCtaClasses}
          >
            <span>View my work</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]"
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {showContactNotice && !contactDestination && (
        <p
          role="status"
          className="mt-3 max-w-[44ch] text-xs leading-relaxed text-muted"
        >
          Direct contact details will be available soon.
        </p>
      )}

      <div
        aria-hidden="true"
        className="mt-9 h-px w-full max-w-[520px] bg-foreground/15 dark:bg-white/18"
      />

      <ul
        aria-label="Key value propositions"
        className="mt-5 grid w-full max-w-[520px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6"
      >
        {VALUE_PROPOSITIONS.map(({ title, subtitle, Icon }) => (
          <li key={title} className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] border border-accent/20 bg-accent-soft text-accent"
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-medium leading-[1.3] tracking-[-0.01em] text-foreground">
                {title}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-[1.4] text-muted">
                {subtitle}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
