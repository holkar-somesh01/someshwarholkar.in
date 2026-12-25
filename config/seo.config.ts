import { portfolioConfig } from "@/config/portfolio.config";
import { socialProfileConfig } from "@/config/social-profile.config";

/**
 * Normalizes an optional site origin URL from `NEXT_PUBLIC_SITE_URL`.
 * Returns `undefined` when unset or invalid so no fabricated or preview URL
 * is ever emitted as a production canonical.
 */
function resolveSiteUrl(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return undefined;

  try {
    const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return url.origin;
  } catch {
    return undefined;
  }
}

export interface SeoConfig {
  readonly name: string;
  /** Only add alternate names after explicit owner confirmation. */
  readonly alternateNames: readonly string[];
  readonly jobTitle: string;
  readonly bio: string;
  readonly defaultTitle: string;
  readonly defaultDescription: string;
  readonly locale: string;
  readonly siteUrl: string | undefined;
  readonly isPreviewDeployment: boolean;
  readonly email: string | undefined;
  readonly phone: string | undefined;
  readonly githubUrl: string | undefined;
  readonly socialProfiles: readonly string[];
  readonly knowsAbout: readonly string[];
  readonly services: readonly string[];
  readonly keywords: readonly string[];
}

const socialProfiles = [
  socialProfileConfig.linkedin,
  socialProfileConfig.github,
  socialProfileConfig.instagram,
].filter((url): url is string => Boolean(url));

export const seoConfig: SeoConfig = {
  name: portfolioConfig.name,
  alternateNames: [],
  jobTitle: "Full Stack & Mobile App Developer",
  bio: "Someshwar Holkar is a freelance full-stack and mobile app developer building web applications, mobile apps and custom software for businesses and startups.",
  defaultTitle: "Someshwar Holkar | Full Stack & Mobile App Developer",
  defaultDescription:
    "Someshwar Holkar is a freelance full-stack and mobile app developer building web applications, mobile apps and custom software for businesses and startups.",
  locale: "en_IN",
  siteUrl: resolveSiteUrl(),
  isPreviewDeployment:
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development",
  email: portfolioConfig.contact?.email,
  phone: portfolioConfig.contact?.phone,
  githubUrl: socialProfileConfig.github,
  socialProfiles,
  knowsAbout: [
    "Full Stack Development",
    "Web Application Development",
    "Mobile App Development",
    "Custom Software Development",
    "Next.js",
    "React",
    "React Native",
    "TypeScript",
    "Node.js",
    "PostgreSQL",
  ],
  services: [
    "Web Development",
    "Mobile App Development",
    "Custom Software Development",
  ],
  keywords: [
    "Someshwar Holkar",
    "Full Stack Developer",
    "Mobile App Developer",
    "Freelance Developer",
    "Web Development",
    "Next.js Developer",
    "React Native Developer",
    "Node.js Developer",
    "Custom Software Development",
  ],
};
