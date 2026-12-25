import { seoConfig } from "@/config/seo.config";

/**
 * Compatibility wrapper around centralized `seoConfig`.
 */
export const siteConfig = {
  name: seoConfig.name,
  role: seoConfig.jobTitle,
  title: seoConfig.defaultTitle,
  description: seoConfig.defaultDescription,
  locale: seoConfig.locale,
  siteUrl: seoConfig.siteUrl,
  isPreviewDeployment: seoConfig.isPreviewDeployment,
  keywords: seoConfig.keywords,
} as const;
