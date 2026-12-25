export type ServiceIconName = "globe" | "smartphone" | "monitor" | "tv";

export interface ServiceItem {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly icon: ServiceIconName;
  readonly href: string;
}

/**
 * Centralized configuration for verified primary development services.
 * Links safely to `#contact` until dedicated `/services/[slug]` pages are approved.
 */
export const servicesConfig: readonly ServiceItem[] = [
  {
    id: "website-development",
    slug: "web-development",
    title: "Website Development",
    shortDescription:
      "Fast, responsive business websites and web applications built with modern full-stack tooling.",
    icon: "globe",
    href: "#contact",
  },
  {
    id: "mobile-application-development",
    slug: "mobile-app-development",
    title: "Mobile Application Development",
    shortDescription:
      "Cross-platform Android and iOS mobile apps built with React Native for real-world business workflows.",
    icon: "smartphone",
    href: "#contact",
  },
  {
    id: "desktop-application-development",
    slug: "desktop-app-development",
    title: "Desktop Application Development",
    shortDescription:
      "Reliable cross-platform desktop software engineered with Electron.js and Node.js.",
    icon: "monitor",
    href: "#contact",
  },
  {
    id: "tv-application-development",
    slug: "tv-application-development",
    title: "TV Application Development",
    shortDescription:
      "Large-screen media and TV applications designed for smooth navigation and clear viewing.",
    icon: "tv",
    href: "#contact",
  },
];
