import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { getPublishedProjects } from "@/config/projects.config";
import { profileConfig } from "@/config/profile.config";
import { seoConfig } from "@/config/seo.config";

const PAGE_URL = `${seoConfig.siteUrl}/my-work`;

export const metadata: Metadata = {
  title: "My Work & Case Studies",
  description: `Explore verified websites, mobile apps, and full-stack software projects by ${profileConfig.displayName}.`,
  alternates: {
    canonical: "/my-work",
  },
  openGraph: {
    type: "website",
    title: `My Work & Case Studies | ${profileConfig.displayName}`,
    description: `Explore verified websites, mobile apps, and full-stack software projects by ${profileConfig.displayName}.`,
    url: PAGE_URL,
  },
};

export default function MyWorkIndexPage() {
  const projects = getPublishedProjects();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${PAGE_URL}#collection`,
        url: PAGE_URL,
        name: `My Work & Case Studies | ${profileConfig.displayName}`,
        description: `Verified projects and case studies by ${profileConfig.displayName}.`,
        isPartOf: { "@id": `${seoConfig.siteUrl}#website` },
      },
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
            item: PAGE_URL,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="w-full bg-background pt-24 pb-16 text-foreground sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-muted"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">My Work</span>
          </nav>

          <div className="mt-5 max-w-[62ch]">
            <h1 className="type-display text-foreground">
              My <span className="text-accent">Work</span>
            </h1>
            <p className="type-body mt-3 text-muted">
              Selected web, mobile, and full-stack software projects by{" "}
              {profileConfig.displayName}. Open any project to view its verified
              overview and official links.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-6">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/45 hover:shadow-[var(--shadow-card)] sm:p-6"
              >
                <div>
                  <div className="flex h-[160px] w-full items-center justify-center rounded-xl bg-surface-subtle p-4">
                    <Image
                      src={project.existingShelfImage}
                      alt={project.projectName}
                      width={project.shelfPosition.imageWidth}
                      height={project.shelfPosition.imageHeight}
                      sizes="(max-width: 639px) 86vw, (max-width: 1023px) 44vw, 30vw"
                      className="max-h-full w-auto max-w-full object-contain"
                    />
                  </div>

                  <p className="mt-4 text-xs font-medium uppercase tracking-[0.06em] text-accent">
                    {project.sectorCategory} · {project.category}
                  </p>
                  <h2 className="type-chapter mt-1.5 text-foreground">
                    {project.projectName}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {project.projectOverview}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <Link
                    href={`/my-work/${project.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-accent-hover"
                  >
                    <span>View Case Study</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-foreground"
                  >
                    <span>
                      {project.playStoreUrl
                        ? "Play Store"
                        : project.githubUrl
                          ? "GitHub"
                          : "Official Website"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
