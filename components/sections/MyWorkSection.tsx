"use client";

import "@/styles/my-work.css";
import Image from "next/image";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import {
  SHELF_STAGE,
  getFeaturedProjects,
  getProjectExhibitGeometry,
  type PortfolioProject,
} from "@/config/projects.config";

export interface MyWorkSectionProps {
  /**
   * Optional hook for a future projector-based project details experience.
   * When omitted, clicking an exhibit opens its verified destination URL.
   */
  readonly onSelectProject?: (project: PortfolioProject) => void;
}

function DesktopShelfExhibit({
  project,
  onSelectProject,
}: {
  readonly project: PortfolioProject;
  readonly onSelectProject?: (project: PortfolioProject) => void;
}) {
  const geo = getProjectExhibitGeometry(project.shelfPosition);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onSelectProject) {
      event.preventDefault();
      onSelectProject(project);
    }
  };

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label={`${project.title} — ${project.category}`}
      className="work-exhibit-link group pointer-events-auto absolute block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      style={{
        left: `${geo.boxLeftPct}%`,
        top: `${geo.boxTopPct}%`,
        width: `${geo.boxWidthPct}%`,
        height: `${geo.boxHeightPct}%`,
      }}
    >
      {/* Grounded contact shadow directly beneath the visible object base */}
      <span
        aria-hidden="true"
        className="work-exhibit-shadow pointer-events-none absolute -bottom-[6%] left-[4%] right-[4%] z-0 h-[14%]"
      />

      {/* Alpha-compensated object image so visible bottom rests flush on shelf floor */}
      <span className="work-exhibit-visual pointer-events-none relative z-10 block h-full w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            left: `${geo.imgLeftPct}%`,
            top: `${geo.imgTopPct}%`,
            width: `${geo.imgWidthPct}%`,
            height: `${geo.imgHeightPct}%`,
          }}
        />
      </span>

      {/* Hover / keyboard-focus tooltip anchored cleanly above the exhibit */}
      <span
        role="tooltip"
        className="work-exhibit-tooltip absolute bottom-[calc(100%+10px)] left-1/2 z-30 w-max max-w-[230px] rounded-lg border border-white/15 bg-[#101421]/92 px-3 py-1.5 text-center shadow-xl backdrop-blur-sm"
      >
        <span className="flex items-center justify-center gap-1 whitespace-nowrap font-display text-xs font-bold text-white">
          <span>{project.title}</span>
          <ArrowUpRight
            className="h-3 w-3 shrink-0 text-indigo-300"
            aria-hidden="true"
          />
        </span>
        <span className="mt-0.5 block text-[10px] font-medium tracking-[0.02em] text-indigo-200/90">
          {project.category}
        </span>
      </span>
    </a>
  );
}

function MobileShelfCubby({
  project,
  onSelectProject,
}: {
  readonly project: PortfolioProject;
  readonly onSelectProject?: (project: PortfolioProject) => void;
}) {
  const { alpha } = project.shelfPosition;
  const geo = getProjectExhibitGeometry(project.shelfPosition);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onSelectProject) {
      event.preventDefault();
      onSelectProject(project);
    }
  };

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label={`${project.title} — ${project.category}`}
      className="work-exhibit-link work-cabinet-cubby group cursor-pointer focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
    >
      {/* Overhead recessed LED warm spotlight dot */}
      <span className="work-cabinet-spotlight-bulb" aria-hidden="true" />

      {/* Compartment interior holding alpha-compensated transparent project object */}
      <div className="relative z-10 flex h-[112px] w-full items-end justify-center px-2 pt-5 sm:h-[146px] sm:px-4 md:h-[188px] md:px-5 md:pt-7">
        <span
          aria-hidden="true"
          className="work-exhibit-shadow pointer-events-none absolute bottom-[-4px] left-[8%] right-[8%] z-0 h-3.5 md:h-4"
        />

        {/* Visible alpha box rests flush on the shelf board; inner image offsets transparent padding */}
        <span className="work-exhibit-visual relative z-10 flex h-full w-full items-end justify-center">
          <span
            className="relative block max-h-full max-w-full"
            style={{
              aspectRatio: `${alpha.width} / ${alpha.height}`,
              width: "100%",
            }}
          >
            <Image
              src={project.image}
              alt={project.title}
              width={project.shelfPosition.imageWidth}
              height={project.shelfPosition.imageHeight}
              sizes="(max-width: 639px) 46vw, 44vw"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                left: `${geo.imgLeftPct}%`,
                top: `${geo.imgTopPct}%`,
                width: `${geo.imgWidthPct}%`,
                height: `${geo.imgHeightPct}%`,
              }}
            />
          </span>
        </span>
      </div>

      {/* Physical walnut shelf plank with brushed brass-pinned HTML nameplate */}
      <div className="work-cabinet-plank flex min-h-[34px] items-center justify-center px-1.5 py-1.5 sm:min-h-[38px] sm:px-2.5 md:min-h-[42px] md:px-3">
        <span className="work-cabinet-nameplate px-2.5 sm:px-3">
          <span className="text-center font-display text-[9.5px] font-bold leading-tight tracking-[0.01em] text-[#f9ebd7] sm:text-[11px] md:text-[12.5px]">
            {project.title}
          </span>
        </span>
      </div>
    </a>
  );
}

function EmptyProjectsState() {
  return (
    <div className="mt-4 rounded-xl border border-border bg-surface/80 p-4 backdrop-blur-sm dark:border-white/12 dark:bg-[#101421]/65">
      <div className="flex items-center gap-2 text-sm font-bold text-foreground">
        <FolderOpen className="h-4 w-4 text-accent" aria-hidden="true" />
        <span>No projects published yet</span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-[13px]">
        Verified projects will appear on the display shelf once published.
      </p>
    </div>
  );
}

/**
 * My Work section (#portfolio) — Responsive Interactive Studio Shelf.
 *
 * Desktop (>= 1024px): One unified 1672x941 scene container containing BOTH
 * the studio cabinet background and all 6 alpha-compensated project exhibits.
 *
 * Mobile & Tablet (< 1024px): 2-column x 3-row integrated walnut cabinet
 * resting inside the theme-matched studio background (`my-work-mobile-bg-*`),
 * with warm overhead spotlights, brass-pinned HTML nameplates, and 3 bottom drawers.
 */
export function MyWorkSection({ onSelectProject }: MyWorkSectionProps = {}) {
  const featuredProjects = getFeaturedProjects();
  const hasProjects = featuredProjects.length > 0;

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className="relative w-full scroll-mt-16 overflow-x-clip bg-background text-foreground"
    >
      {/* ================================================================== */}
      {/* Desktop (>= 1024px): Unified 1672x941 Interactive Studio Scene     */}
      {/* ================================================================== */}
      <div
        className="relative hidden w-full lg:block"
        style={{
          aspectRatio: `${SHELF_STAGE.width} / ${SHELF_STAGE.height}`,
        }}
      >
        <div
          aria-hidden="true"
          className="work-cabinet-bg pointer-events-none absolute inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="work-cabinet-scrim pointer-events-none absolute inset-0 z-10 hidden dark:block"
        />

        {/* Left wall heading cleanly positioned above the potted plant */}
        <div
          className="pointer-events-auto absolute z-20 flex flex-col justify-center"
          style={{
            left: "4.8%",
            top: "20%",
            width: "21.5%",
            bottom: "36%",
          }}
        >
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-[1.5px] w-8 bg-accent" />
            <p className="text-[clamp(0.85rem,1.05vw,1rem)] font-medium text-foreground/85">
              Portfolio
            </p>
          </div>

          <h2
            id="portfolio-heading"
            className="font-display mt-3 text-[clamp(2.4rem,4.2vw,4rem)] font-black leading-[1.03] tracking-[-0.028em] text-foreground"
          >
            My <span className="text-accent">Work</span>
          </h2>

          {hasProjects ? (
            <p className="mt-3 max-w-[26ch] text-[clamp(0.875rem,1.1vw,1.05rem)] leading-relaxed text-muted">
              Selected projects built to solve real-world problems.
            </p>
          ) : (
            <EmptyProjectsState />
          )}
        </div>

        {/* All 6 interactive project exhibits inside the shared coordinate space */}
        {hasProjects && (
          <div className="pointer-events-none absolute inset-0 z-20">
            {featuredProjects.map((project) => (
              <DesktopShelfExhibit
                key={project.id}
                project={project}
                onSelectProject={onSelectProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* Mobile & Tablet (< 1024px): 2x3 Walnut Cabinet in Studio Room      */}
      {/* ================================================================== */}
      <div className="work-mobile-section w-full px-3 pt-9 pb-10 sm:px-6 sm:pt-12 sm:pb-14 md:px-10 lg:hidden">
        {/* Layer 1 & 2: Theme-matched studio room bg + soft edge blending */}
        <div aria-hidden="true" className="work-mobile-studio-bg" />

        {/* Layer 3–5: Heading, grounded 2x3 walnut cabinet & project objects */}
        <div className="relative z-10 mx-auto max-w-[780px]">
          <div className="pr-5 sm:pr-8">
            <h2 className="font-display text-[clamp(2.25rem,8.5vw,3.25rem)] font-black leading-[1.02] tracking-[-0.03em] text-foreground">
              My <span className="text-accent">Work</span>
            </h2>

            {hasProjects ? (
              <p className="mt-2 max-w-[34ch] text-[13.5px] leading-relaxed text-foreground/78 sm:text-[15px] md:text-base">
                Selected projects built to solve real-world problems.
              </p>
            ) : (
              <EmptyProjectsState />
            )}
          </div>

          {hasProjects && (
            <div className="mt-6 px-2.5 pr-5 sm:mt-8 sm:px-4 sm:pr-7">
              <div className="work-cabinet-shell">
                <div className="work-cabinet-grid grid-cols-2">
                  {featuredProjects.map((project) => (
                    <MobileShelfCubby
                      key={project.id}
                      project={project}
                      onSelectProject={onSelectProject}
                    />
                  ))}
                </div>

                {/* Bottom console cabinet with 3 recessed drawer fronts */}
                <div className="work-cabinet-base" aria-hidden="true">
                  <div className="grid grid-cols-3 gap-[3px] bg-[#2a1509] px-1 pb-1.5">
                    <div className="work-cabinet-drawer h-[40px] sm:h-[48px]" />
                    <div className="work-cabinet-drawer h-[40px] sm:h-[48px]" />
                    <div className="work-cabinet-drawer h-[40px] sm:h-[48px]" />
                  </div>
                </div>
              </div>

              {/* Realistic floor grounding shadow directly beneath the cabinet */}
              <div className="work-cabinet-floor-shadow" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
