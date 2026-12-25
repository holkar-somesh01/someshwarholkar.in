import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import {
  getProjectBySlug,
  getPublishedProjects,
} from "@/config/projects.config";
import { profileConfig } from "@/config/profile.config";
import { seoConfig } from "@/config/seo.config";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonicalUrl = `${seoConfig.siteUrl}/my-work/${project.slug}`;

  return {
    title: {
      absolute: project.seoTitle,
    },
    description: project.seoDescription,
    alternates: {
      canonical: `/my-work/${project.slug}`,
    },
    openGraph: {
      type: "article",
      title: project.seoTitle,
      description: project.seoDescription,
      url: canonicalUrl,
      siteName: seoConfig.siteName,
      images: [
        {
          url: project.existingShelfImage,
          alt: `${project.projectName} — ${project.category}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.seoTitle,
      description: project.seoDescription,
      images: [project.existingShelfImage],
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const canonicalUrl = `${seoConfig.siteUrl}/my-work/${project.slug}`;
  const personId = `${seoConfig.siteUrl}#person`;
  const isSoftwareApp =
    Boolean(project.playStoreUrl) ||
    project.platforms.includes("Mobile Application");

  const projectSchema: Record<string, unknown> = {
    "@type": isSoftwareApp ? "SoftwareApplication" : "CreativeWork",
    "@id": `${canonicalUrl}#project`,
    name: project.projectName,
    description: project.projectOverview,
    genre: project.sectorCategory,
    url: project.url,
    contributor: { "@id": personId },
    ...(isSoftwareApp ? { applicationCategory: project.sectorCategory } : {}),
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: project.seoTitle,
        description: project.seoDescription,
        isPartOf: { "@id": `${seoConfig.siteUrl}#website` },
        mainEntity: { "@id": `${canonicalUrl}#project` },
      },
      projectSchema,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${seoConfig.siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "My Work",
            item: `${seoConfig.siteUrl}/my-work`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.projectName,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  const otherProjects = getPublishedProjects().filter(
    (p) => p.slug !== project.slug
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article className="w-full bg-background pt-24 pb-16 text-foreground sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/my-work"
              className="transition-colors hover:text-foreground"
            >
              My Work
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">{project.projectName}</span>
          </nav>

          <Link
            href="/my-work"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to My Work</span>
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
                {project.sectorCategory} · {project.category}
              </p>

              <h1 className="type-display mt-3 text-foreground">
                {project.projectName}
              </h1>

              <p className="type-body mt-4 text-muted">
                {project.projectOverview}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                Portfolio entry by {profileConfig.displayName} (
                {profileConfig.title}). All brand names belong to their
                respective owners; this page is not the official client website.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {project.officialWebsiteUrl && (
                  <a
                    href={project.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-colors hover:bg-cta-hover"
                  >
                    <span>Visit Official Website</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {project.playStoreUrl && (
                  <a
                    href={project.playStoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-colors hover:bg-cta-hover"
                  >
                    <span>View Play Store</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-cta px-5 text-sm font-bold text-white transition-colors hover:bg-cta-hover"
                  >
                    <span>View GitHub</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                <Link
                  href="/contact"
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-border bg-surface px-5 text-sm font-bold text-foreground transition-colors hover:border-accent/45 hover:bg-accent-soft"
                >
                  <span>Start a similar project</span>
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center rounded-2xl border border-border bg-surface-subtle p-6 sm:p-8">
              <Image
                src={project.existingShelfImage}
                alt={`${project.projectName} — ${project.category}`}
                width={project.shelfPosition.imageWidth}
                height={project.shelfPosition.imageHeight}
                sizes="(max-width: 1023px) 88vw, 440px"
                priority
                className="max-h-[280px] w-auto max-w-full object-contain"
              />
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 border-t border-border pt-10 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                Category
              </h2>
              <p className="mt-2 font-display text-base font-bold text-foreground">
                {project.sectorCategory}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                Platforms
              </h2>
              <p className="mt-2 font-display text-base font-bold text-foreground">
                {project.platforms.join(", ")}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                Related Services
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {project.relatedServices.map((service) => (
                  <Link
                    key={service}
                    href="/#services"
                    className="inline-flex items-center gap-1 rounded-md border border-accent/20 bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent transition-colors hover:border-accent/50"
                  >
                    <span>{service}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {project.developerContribution && (
            <section className="mt-10 rounded-2xl border border-border bg-surface p-6">
              <h2 className="type-chapter text-foreground">
                Developer Contribution
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
                {project.developerContribution}
              </p>
            </section>
          )}

          <section className="mt-14 border-t border-border pt-10">
            <h2 className="type-chapter text-foreground">More Projects</h2>
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {otherProjects.map((item) => (
                <Link
                  key={item.id}
                  href={`/my-work/${item.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 transition-colors hover:border-accent/45 hover:bg-accent-soft"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-foreground">
                      {item.projectName}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {item.sectorCategory}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-accent"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </article>

      <Footer />
    </>
  );
}
