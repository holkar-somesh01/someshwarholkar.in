import { profileConfig } from "@/config/profile.config";

/**
 * Resolves the canonical production origin URL.
 * Always standardizes to `https://www.someshwarholkar.in` (matching Vercel's
 * live production redirect) and never emits localhost, non-www, or preview URLs.
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      const url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
      if (url.hostname === "someshwarholkar.in") {
        url.hostname = "www.someshwarholkar.in";
        return url.origin;
      }
      if (
        !url.hostname.includes("localhost") &&
        !url.hostname.endsWith(".vercel.app")
      ) {
        return url.origin;
      }
    } catch {
      // Fall through to verified official canonical domain
    }
  }
  return profileConfig.websiteUrl;
}

export interface SeoConfig {
  readonly fullName: string;
  readonly name: string;
  readonly siteName: string;
  readonly alternateSiteName: string;
  readonly alternateNames: readonly string[];
  readonly jobTitle: string;
  readonly bio: string;
  readonly defaultTitle: string;
  readonly defaultDescription: string;
  readonly locale: string;
  readonly siteUrl: string;
  readonly serviceArea: string;
  readonly currentEmployer: string;
  readonly isPreviewDeployment: boolean;
  readonly email: string;
  readonly phone: string;
  readonly githubUrl: string;
  readonly socialProfiles: readonly string[];
  readonly knowsAbout: readonly string[];
  readonly services: readonly string[];
  readonly keywords: readonly string[];
}

export const seoConfig: SeoConfig = {
  fullName: profileConfig.fullName,
  name: profileConfig.displayName,
  siteName: "Someshwar Holkar – Software Developer",
  alternateSiteName: "Someshwar Holkar",
  alternateNames: [profileConfig.displayName, ...profileConfig.alternateNames],
  jobTitle: profileConfig.title,
  bio: "Someshwar Holkar is a software developer serving Maharashtra, building websites, mobile apps, desktop software and TV applications.",
  defaultTitle: "Someshwar Holkar | Software & Full Stack Developer",
  defaultDescription:
    "Someshwar Holkar is a software developer serving Maharashtra, building websites, mobile apps, desktop software and TV applications.",
  locale: "en_IN",
  siteUrl: resolveSiteUrl(),
  serviceArea: profileConfig.serviceArea,
  currentEmployer:
    profileConfig.employment[profileConfig.employment.length - 1]?.company ??
    "Inficom AI Solutions",
  isPreviewDeployment:
    process.env.VERCEL_ENV === "preview" ||
    process.env.VERCEL_ENV === "development",
  email: profileConfig.email,
  phone: profileConfig.phone,
  githubUrl: profileConfig.social.github,
  socialProfiles: [
    profileConfig.social.linkedin,
    profileConfig.social.github,
  ],
  knowsAbout: [
    "MERN Stack",
    "React.js",
    "React Native",
    "Electron.js",
    "Node.js",
    "Express.js",
    "MongoDB",
    "MySQL",
    "AI Integration",
    "Web Development",
    "Mobile App Development",
    "Desktop Application Development",
    "TV Application Development",
  ],
  services: profileConfig.services,
  keywords: [
    "Someshwar Santosh Holkar",
    "Someshwar Holkar",
    "Software Developer in Maharashtra",
    "Full Stack Developer in Maharashtra",
    "Website Development in Maharashtra",
    "Mobile App Development in Maharashtra",
    "MERN Stack Developer",
    "React Native Developer",
    "Desktop Application Developer",
    "Electron.js Developer",
    "TV Application Developer",
    "Custom Software Development",
    "Multi-platform Application Development",
  ],
};
