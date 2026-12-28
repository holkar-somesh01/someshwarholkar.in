import type { PortfolioConfig } from "@/types/coding.types";
import { profileConfig } from "@/config/profile.config";

/**
 * Central portfolio configuration derived from verified `profileConfig`.
 */
export const portfolioConfig: PortfolioConfig = {
  name: profileConfig.displayName,
  brand: "SH.",
  role: profileConfig.subtitle,
  taglineLines: ["You bring the idea.", "I engineer the solution."],
  description:
    "Building websites, mobile apps, desktop software and TV applications that solve real business problems.",
  contact: {
    email: profileConfig.email,
    phone: profileConfig.phone,
  },
  resumeUrl: undefined,
  socialLinks: [],
  navigation: [
    { id: "hero", label: "Home", href: "#hero", enabled: true },
    { id: "about", label: "About", href: "#about", enabled: true },
    { id: "portfolio", label: "Portfolio", href: "#portfolio", enabled: true },
    { id: "services", label: "Services", href: "#services", enabled: true },
    { id: "contact", label: "Contact", href: "#contact", enabled: true },
  ],
  assets: {
    heroBackground: {
      darkPng: "/images/hero-background-dark.png",
      darkWebp: "/images/hero-background-dark.webp",
      lightPng: "/images/hero-background-light.png",
      lightWebp: "/images/hero-background-light.webp",
    },
    robot: {
      posterUrl: "/animations/robot-final/poster.webp",
      completePosterUrl: "/animations/robot-final/poster-complete.webp",
      alt: "Full-body white robot with blue LED eyes seated at a desk typing code on a dark grey laptop with a coffee mug",
      width: 862,
      height: 864,
    },
    robotAnimationManifestUrl: "/animations/robot-final/manifest.json",
  },
};

export const enabledNavigation = portfolioConfig.navigation.filter(
  (item) => item.enabled
);

/**
 * Hero robot coding animation replay lifecycle configuration.
 * Change `replayDelayMs` to adjust the pause between completed cycles.
 */
export const robotAnimationConfig = {
  autoReplay: true,
  replayDelayMs: 4000,
  pauseWhenOffscreen: true,
  pauseWhenTabHidden: true,
} as const;
