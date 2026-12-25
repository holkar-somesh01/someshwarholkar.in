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
  const personId = `${seoConfig.siteUrl}#person`;

  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": personId,
    name: seoConfig.fullName,
    alternateName: seoConfig.alternateNames,
    jobTitle: seoConfig.jobTitle,
    description: seoConfig.bio,
    url: seoConfig.siteUrl,
    email: `mailto:${seoConfig.email}`,
    telephone: seoConfig.phone,
    sameAs: seoConfig.socialProfiles,
    worksFor: {
      "@type": "Organization",
      name: seoConfig.currentEmployer,
    },
    knowsAbout: seoConfig.knowsAbout,
  };

  const services: Record<string, unknown>[] = seoConfig.services.map(
    (serviceName) => ({
      "@type": "Service",
      name: serviceName,
      provider: { "@id": personId },
      areaServed: {
        "@type": "AdministrativeArea",
        name: seoConfig.serviceArea,
      },
    })
  );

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

  const websiteUrl = `${seoConfig.siteUrl}/`;

  const graph: Record<string, unknown>[] = [
    person,
    {
      "@type": "WebSite",
      "@id": `${seoConfig.siteUrl}#website`,
      name: seoConfig.siteName,
      alternateName: seoConfig.alternateSiteName,
      url: websiteUrl,
      description: seoConfig.defaultDescription,
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    {
      "@type": "ProfilePage",
      "@id": `${seoConfig.siteUrl}#profile`,
      url: websiteUrl,
      name: seoConfig.defaultTitle,
      description: seoConfig.defaultDescription,
      mainEntity: { "@id": personId },
    },
    ...services,
    projectList,
  ];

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
