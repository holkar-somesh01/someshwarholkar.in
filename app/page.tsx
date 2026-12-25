import { existsSync } from "node:fs";
import path from "node:path";
import { HeroSection } from "@/components/hero/hero-section";
import { AboutSection } from "@/components/about/AboutSection";
import { PortfolioSections } from "@/components/sections/portfolio-sections";
import { navigationShelfConfig } from "@/config/navigation-shelf.config";
import { portfolioConfig } from "@/config/portfolio.config";
import { siteConfig } from "@/config/site.config";
import { socialProfileConfig } from "@/config/social-profile.config";
import type {
  NavigationShelfId,
  ShelfAssetAvailability,
} from "@/types/navigation-shelf.types";

function buildStructuredData() {
  const sameAs = [
    socialProfileConfig.linkedin,
    socialProfileConfig.github,
    socialProfileConfig.instagram,
  ].filter((url): url is string => Boolean(url));

  const person: Record<string, unknown> = {
    "@type": "Person",
    name: portfolioConfig.name,
    jobTitle: portfolioConfig.role,
    description: portfolioConfig.description,
    ...(siteConfig.siteUrl ? { url: siteConfig.siteUrl } : {}),
    ...(portfolioConfig.contact?.email
      ? { email: `mailto:${portfolioConfig.contact.email}` }
      : {}),
    ...(portfolioConfig.contact?.phone
      ? { telephone: portfolioConfig.contact.phone }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const graph: Record<string, unknown>[] = [person];

  if (siteConfig.siteUrl) {
    graph.push({
      "@type": "WebSite",
      name: siteConfig.title,
      url: siteConfig.siteUrl,
      description: siteConfig.description,
      inLanguage: "en",
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export default function Home() {
  const publicDir = path.join(process.cwd(), "public");
  const shelfAssets = navigationShelfConfig.items.reduce(
    (acc, item) => {
      const relative = item.image.replace(/^\/+/, "");
      acc[item.id] = existsSync(path.join(publicDir, relative));
      return acc;
    },
    {} as Record<NavigationShelfId, boolean>
  ) as ShelfAssetAvailability;

  const jsonLd = buildStructuredData();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HeroSection shelfAssets={shelfAssets} />
      <AboutSection />
      <PortfolioSections />
    </>
  );
}
