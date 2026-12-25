import { existsSync } from "node:fs";
import path from "node:path";
import { HeroSection } from "@/components/hero/hero-section";
import { AboutSection } from "@/components/about/AboutSection";
import { PortfolioSections } from "@/components/sections/portfolio-sections";
import { navigationShelfConfig } from "@/config/navigation-shelf.config";
import { getFeaturedProjects } from "@/config/projects.config";
import { seoConfig } from "@/config/seo.config";
import type {
  NavigationShelfId,
  ShelfAssetAvailability,
} from "@/types/navigation-shelf.types";

function buildStructuredData() {
  const personId = seoConfig.siteUrl
    ? `${seoConfig.siteUrl}#person`
    : "#person";

  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": personId,
    name: seoConfig.name,
    ...(seoConfig.alternateNames.length > 0
      ? { alternateName: seoConfig.alternateNames }
      : {}),
    jobTitle: seoConfig.jobTitle,
    description: seoConfig.bio,
    knowsAbout: seoConfig.knowsAbout,
    ...(seoConfig.siteUrl ? { url: seoConfig.siteUrl } : {}),
    ...(seoConfig.email ? { email: `mailto:${seoConfig.email}` } : {}),
    ...(seoConfig.phone ? { telephone: seoConfig.phone } : {}),
    ...(seoConfig.socialProfiles.length > 0
      ? { sameAs: seoConfig.socialProfiles }
      : {}),
  };

  const featuredProjects = getFeaturedProjects();
  const projectList: Record<string, unknown> = {
    "@type": "ItemList",
    name: "Selected Portfolio Projects",
    itemListElement: featuredProjects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        name: project.title,
        description: project.description,
        genre: project.category,
        url: project.url,
        creator: { "@id": personId },
      },
    })),
  };

  const graph: Record<string, unknown>[] = [person, projectList];

  if (seoConfig.siteUrl) {
    graph.push(
      {
        "@type": "WebSite",
        "@id": `${seoConfig.siteUrl}#website`,
        name: seoConfig.defaultTitle,
        url: seoConfig.siteUrl,
        description: seoConfig.defaultDescription,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${seoConfig.siteUrl}#profile`,
        url: seoConfig.siteUrl,
        name: seoConfig.defaultTitle,
        description: seoConfig.defaultDescription,
        mainEntity: { "@id": personId },
      }
    );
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
