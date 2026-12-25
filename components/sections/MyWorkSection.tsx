"use client";

import "@/styles/my-work.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
} from "lucide-react";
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

function chunkProjects(
  projects: readonly PortfolioProject[],
  size: number
): PortfolioProject[][] {
  const groups: PortfolioProject[][] = [];
  for (let i = 0; i < projects.length; i += size) {
    groups.push(projects.slice(i, i + size));
  }
  return groups;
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

      {/* Larger compartment interior with minimal wasted top space */}
      <div className="relative z-10 flex h-[170px] w-full items-end justify-center px-4 pt-5 sm:h-[178px] sm:px-5 md:h-[196px]">
        <span
          aria-hidden="true"
          className="work-exhibit-shadow pointer-events-none absolute bottom-[-4px] left-[8%] right-[8%] z-0 h-4"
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
              sizes="(max-width: 639px) 88vw, 44vw"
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

      {/* Physical walnut shelf plank with readable title, category & touch affordance */}
      <div className="work-cabinet-plank flex min-h-[52px] items-center justify-between gap-2.5 px-3.5 py-2 sm:min-h-[56px]">
        <div className="min-w-0">
          <h3 className="font-display text-[13.5px] font-bold leading-snug tracking-[0.005em] text-[#fff6ea] sm:text-[14px]">
            {project.title}
          </h3>
          <p className="mt-0.5 text-[11px] font-medium leading-tight text-[#e7c7a3]">
            {project.category}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#d6aa72]/45 bg-[#311a0c]/85 text-[#f2c58d] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </a>
  );
}

function ResponsiveShelfShowcase({
  projects,
  onSelectProject,
}: {
  readonly projects: readonly PortfolioProject[];
  readonly onSelectProject?: (project: PortfolioProject) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isTablet, setIsTablet] = useState(false);
  const [activeGroup, setActiveGroup] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const sync = () => {
      setIsTablet(mq.matches);
      setActiveGroup(0);
      trackRef.current?.scrollTo({ left: 0, behavior: "auto" });
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const groupSize = isTablet ? 4 : 2;
  const groups = useMemo(
    () => chunkProjects(projects, groupSize),
    [projects, groupSize]
  );

  const handleScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIndex = Math.round(el.scrollLeft / el.clientWidth);
    setActiveGroup(Math.max(0, Math.min(groups.length - 1, nextIndex)));
  }, [groups.length]);

  const goToGroup = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(groups.length - 1, index));
      const el = trackRef.current;
      if (el) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        el.scrollTo({
          left: clamped * el.clientWidth,
          behavior: reduced ? "auto" : "smooth",
        });
      }
      setActiveGroup(clamped);
    },
    [groups.length]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToGroup(activeGroup + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToGroup(activeGroup - 1);
    }
  };

  const rangeStart = activeGroup * groupSize + 1;
  const rangeEnd = Math.min(projects.length, (activeGroup + 1) * groupSize);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Portfolio project showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="mt-5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:mt-7"
    >
      {/* Integrated walnut cabinet frame */}
      <div className="work-cabinet-shell">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="work-showcase-track"
        >
          {groups.map((group, groupIndex) => (
            <div
              key={group.map((p) => p.id).join("-")}
              role="group"
              aria-roledescription="slide"
              aria-label={`Project group ${groupIndex + 1} of ${groups.length}`}
              className="work-showcase-slide"
            >
              <div className="work-cabinet-grid grid-cols-1 sm:grid-cols-2">
                {group.map((project) => (
                  <MobileShelfCubby
                    key={project.id}
                    project={project}
                    onSelectProject={onSelectProject}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom console cabinet with 3 recessed drawer fronts */}
        <div className="work-cabinet-base" aria-hidden="true">
          <div className="grid grid-cols-3 gap-[3px] bg-[#2a1509] px-1 pb-1.5">
            <div className="work-cabinet-drawer h-[38px] sm:h-[46px]" />
            <div className="work-cabinet-drawer h-[38px] sm:h-[46px]" />
            <div className="work-cabinet-drawer h-[38px] sm:h-[46px]" />
          </div>
        </div>
      </div>

      {/* Realistic floor grounding shadow directly beneath the cabinet */}
      <div className="work-cabinet-floor-shadow" aria-hidden="true" />

      {/* Accessible swipe navigation controls, pagination dots & project count */}
      {groups.length > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToGroup(activeGroup - 1)}
            disabled={activeGroup === 0}
            aria-label="Previous project group"
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-bold text-foreground transition-colors hover:border-accent/55 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Prev</span>
          </button>

          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Project groups">
              {groups.map((_, index) => {
                const isActive = index === activeGroup;
                return (
                  <button
                    key={index}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show project group ${index + 1} of ${groups.length}`}
                    onClick={() => goToGroup(index)}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      isActive
                        ? "w-6 bg-accent"
                        : "w-2 bg-foreground/25 hover:bg-foreground/45"
                    }`}
                  />
                );
              })}
            </div>
            <p
              aria-live="polite"
              className="text-[11px] font-medium tabular-nums text-muted"
            >
              {String(rangeStart).padStart(2, "0")}–
              {String(rangeEnd).padStart(2, "0")} of{" "}
              {String(projects.length).padStart(2, "0")}
            </p>
          </div>

          <button
            type="button"
            onClick={() => goToGroup(activeGroup + 1)}
            disabled={activeGroup === groups.length - 1}
            aria-label="Next project group"
            className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-bold text-foreground transition-colors hover:border-accent/55 hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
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
 * Tablet (640px–1023px): 2-column walnut showcase (4 projects per view).
 * Mobile (320px–639px): 1-column walnut showcase (2 stacked projects per group)
 * with native horizontal scroll-snap swipe, Prev/Next, dots, and keyboard nav.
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
      {/* Tablet & Mobile (< 1024px): Layered Studio Room + Walnut Showcase  */}
      {/* ================================================================== */}
      <div className="work-mobile-section w-full px-4 pt-9 pb-10 sm:px-7 sm:pt-12 sm:pb-14 md:px-10 lg:hidden">
        {/* Layer 1 & 2: Theme-matched studio room bg + soft edge blending */}
        <div aria-hidden="true" className="work-mobile-studio-bg" />

        {/* Layer 3–6: Heading, grounded wooden cabinet, objects & controls */}
        <div className="relative z-10 mx-auto max-w-[820px]">
          <div className="pr-6 sm:pr-10">
            <h2 className="font-display text-[clamp(2.25rem,8.5vw,3.25rem)] font-black leading-[1.02] tracking-[-0.03em] text-foreground">
              My <span className="text-accent">Work</span>
            </h2>

            {hasProjects ? (
              <p className="mt-2 max-w-[34ch] text-[14px] leading-relaxed text-foreground/78 sm:text-[15px] md:text-base">
                Selected projects built to solve real-world problems.
              </p>
            ) : (
              <EmptyProjectsState />
            )}
          </div>

          {hasProjects && (
            <div className="pr-4 sm:pr-6">
              <ResponsiveShelfShowcase
                projects={featuredProjects}
                onSelectProject={onSelectProject}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
