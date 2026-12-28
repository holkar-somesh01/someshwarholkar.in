"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu } from "lucide-react";
import { enabledNavigation, portfolioConfig } from "@/config/portfolio.config";
import { profileConfig } from "@/config/profile.config";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { MobileMenu } from "@/components/layout/mobile-menu";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 -mb-16 w-full border-b border-[var(--nav-border)] bg-[var(--nav-bg)] backdrop-blur-[6px] transition-colors lg:hidden">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-12">
          <a
            href="#hero"
            aria-label={`${portfolioConfig.name} — ${profileConfig.title}, go to home`}
            className="inline-flex min-w-0 items-center gap-2.5 rounded-md py-1 text-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Image
              src="/images/brand/sh-logo.webp"
              alt=""
              width={36}
              height={36}
              priority
              className="h-9 w-9 shrink-0 rounded-full object-contain"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold tracking-tight text-foreground sm:text-[15px]">
                {portfolioConfig.name}
              </span>
              <span className="block truncate text-[11px] font-medium tracking-tight text-muted">
                {profileConfig.title}
              </span>
            </span>
          </a>

          <div className="flex items-center gap-2 sm:gap-4">
            {enabledNavigation.length > 0 && (
              <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
                {enabledNavigation.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-accent-soft hover:text-foreground"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}

            <ThemeToggle />

            {enabledNavigation.length > 0 && (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface/80 text-foreground transition-colors hover:border-accent/50 hover:bg-accent-soft md:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={menuOpen}
        items={enabledNavigation}
        onClose={() => setMenuOpen(false)}
      />
    </>
  );
}
