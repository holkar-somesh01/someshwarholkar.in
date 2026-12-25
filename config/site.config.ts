import { portfolioConfig } from "@/config/portfolio.config";

/**
 * Normalizes an optional site origin URL from `NEXT_PUBLIC_SITE_URL`.
 * Returns `undefined` when unset or invalid so we never emit a fabricated domain.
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

export const siteConfig = {
  name: portfolioConfig.name,
  role: portfolioConfig.role,
  title: `${portfolioConfig.name} — ${portfolioConfig.role}`,
  description: portfolioConfig.description,
  locale: "en_IN",
  siteUrl: resolveSiteUrl(),
  keywords: [
    portfolioConfig.name,
    "Full Stack Developer",
    "Mobile App Developer",
    "Next.js Developer",
    "React Native Developer",
    "Node.js Developer",
    "Custom Software Development",
    "Web Application Development",
    "Software Developer Portfolio",
  ],
} as const;
