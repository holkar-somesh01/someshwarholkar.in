"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  Home,
  Layers,
  Mail,
  X,
} from "lucide-react";
import { portfolioConfig } from "@/config/portfolio.config";
import { profileConfig } from "@/config/profile.config";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { NavItemConfig } from "@/types/coding.types";

interface MobileMenuProps {
  isOpen: boolean;
  items: readonly NavItemConfig[];
  onClose: () => void;
}

function NavIcon({ id }: { id: string }) {
  const cls = "h-[18px] w-[18px] shrink-0 text-accent";
  switch (id) {
    case "hero":
      return <Home className={cls} aria-hidden="true" strokeWidth={1.75} />;
    case "about":
      return <BookOpen className={cls} aria-hidden="true" strokeWidth={1.75} />;
    case "portfolio":
    case "projects":
      return (
        <BriefcaseBusiness className={cls} aria-hidden="true" strokeWidth={1.75} />
      );
    case "services":
      return <Layers className={cls} aria-hidden="true" strokeWidth={1.75} />;
    case "contact":
      return <Mail className={cls} aria-hidden="true" strokeWidth={1.75} />;
    default:
      return (
        <ChevronRight className={cls} aria-hidden="true" strokeWidth={1.75} />
      );
  }
}

export function MobileMenu({ isOpen, items, onClose }: MobileMenuProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    closeButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="mobile-navigation"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className="fixed inset-0 z-50 md:hidden"
    >
      {/* Dimmed backdrop */}
      <div
        className="absolute inset-0 bg-[#0b1123]/45 backdrop-blur-[3px] dark:bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in navigation panel */}
      <div className="absolute right-0 top-0 flex h-full w-[min(320px,86vw)] flex-col border-l border-border bg-background/95 shadow-2xl backdrop-blur-md">
        {/* Header with brand identity */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <a
            href="#hero"
            onClick={onClose}
            aria-label={`${portfolioConfig.name} — ${profileConfig.title}, go to home`}
            className="flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Image
              src="/images/brand/sh-logo.webp"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-contain"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold text-foreground">
                {portfolioConfig.name}
              </span>
              <span className="block truncate text-[11px] font-medium text-muted">
                {profileConfig.title}
              </span>
            </span>
          </a>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-2.5 px-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted">
            Navigation
          </p>

          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {items.map((item, idx) => (
              <a
                key={item.id}
                href={item.href}
                onClick={onClose}
                className="group flex min-h-[50px] items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-foreground transition-colors hover:border-accent/20 hover:bg-accent-soft active:bg-accent-soft"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent-soft transition-colors group-hover:border-accent/40">
                  <NavIcon id={item.id} />
                </span>
                <span className="min-w-0 flex-1 text-[15px] font-medium tracking-[-0.01em]">
                  {item.label}
                </span>
                <span className="flex items-center gap-1.5 text-muted transition-colors group-hover:text-accent">
                  <span className="font-mono text-[10.5px]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
            ))}
          </nav>
        </div>

        {/* Footer with theme toggle and primary CTA */}
        <div className="border-t border-border bg-surface/60 px-5 py-4">
          <div className="mb-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted">Appearance</span>
            <ThemeToggle />
          </div>

          <a
            href="#contact"
            onClick={onClose}
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-cta px-4 text-sm font-semibold text-white transition-colors hover:bg-cta-hover"
          >
            <span>Start a project</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
