import type { PortfolioConfig } from "@/types/coding.types";

/**
 * Central portfolio configuration.
 * Optional fields (contact, resumeUrl, socialLinks) are intentionally left empty
 * until real owner-verified values are provided. UI hides unconfigured items.
 */
export const portfolioConfig: PortfolioConfig = {
  name: "Someshwar Holkar",
  brand: "SH.",
  role: "Full Stack & Mobile App Developer",
  taglineLines: ["You bring the idea.", "I build the reality."],
  description:
    "I build web applications, mobile apps and custom software for businesses and startups.",
  contact: {
    email: "someshwarsholkar22@gmail.com",
    phone: "+91 8482816761",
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
