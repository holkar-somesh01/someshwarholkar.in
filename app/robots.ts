import type { MetadataRoute } from "next";
import { seoConfig } from "@/config/seo.config";

export default function robots(): MetadataRoute.Robots {
  // Prevent indexing of temporary Vercel preview deployments
  if (seoConfig.isPreviewDeployment) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const rules: MetadataRoute.Robots["rules"] = {
    userAgent: "*",
    allow: "/",
    disallow: ["/api/"],
  };

  if (!seoConfig.siteUrl) {
    return { rules };
  }

  return {
    rules,
    sitemap: `${seoConfig.siteUrl}/sitemap.xml`,
    host: seoConfig.siteUrl,
  };
}
