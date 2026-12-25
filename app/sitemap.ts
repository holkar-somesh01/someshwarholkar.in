import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/config/projects.config";
import { siteConfig } from "@/config/site.config";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteConfig.siteUrl) {
    return [];
  }

  const now = new Date();
  const projects = getPublishedProjects();

  return [
    {
      url: siteConfig.siteUrl,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.siteUrl}/my-work`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.siteUrl}/experience`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    ...projects.map((project) => ({
      url: `${siteConfig.siteUrl}/my-work/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${siteConfig.siteUrl}/contact`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.7,
    },
  ];
}
