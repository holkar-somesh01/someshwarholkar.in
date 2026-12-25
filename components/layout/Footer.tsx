"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import {
  GitHubGlyph,
  InstagramGlyph,
  LinkedInGlyph,
} from "@/components/ui/SocialIcons";
import { enabledNavigation, portfolioConfig } from "@/config/portfolio.config";
import { profileConfig } from "@/config/profile.config";

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: profileConfig.social.github,
    Icon: GitHubGlyph,
  },
  {
    label: "LinkedIn",
    href: profileConfig.social.linkedin,
    Icon: LinkedInGlyph,
  },
  {
    label: "Instagram",
    href: profileConfig.social.instagram,
    Icon: InstagramGlyph,
  },
] as const;

const emptySubscribe = () => () => {};

export function Footer() {
  const year = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026
  );

  const handleBackToTop = () => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <footer className="w-full border-t border-border bg-background text-foreground">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-12 lg:py-14">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          {/* Brand */}
          <div className="flex items-start gap-3">
            <Link
              href="/#hero"
              aria-label={`${profileConfig.displayName} home`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cta text-xs font-black text-white transition-colors hover:bg-cta-hover"
            >
              {portfolioConfig.brand}
            </Link>
            <div>
              <p className="font-display text-sm font-bold leading-tight text-foreground">
                {profileConfig.displayName}
              </p>
              <p className="mt-1 text-xs text-muted">
                {profileConfig.title} · {profileConfig.serviceArea}
              </p>
            </div>
          </div>

          {/* Navigation & Social */}
          <div className="flex flex-col gap-6 sm:items-end">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-6 gap-y-2"
            >
              {enabledNavigation.map((item) => (
                <Link
                  key={item.id}
                  href={
                    item.id === "contact"
                      ? "/contact"
                      : item.id === "portfolio"
                        ? "/my-work"
                        : `/${item.href}`
                  }
                  className="text-sm font-medium text-muted transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/experience"
                className="text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                Experience
              </Link>
            </nav>

            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-accent/45 hover:bg-accent-soft hover:text-accent"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            © {year} {profileConfig.displayName}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-accent/45 hover:bg-accent-soft"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
