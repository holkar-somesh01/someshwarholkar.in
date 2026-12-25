import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Briefcase, GraduationCap } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { GitHubGlyph, LinkedInGlyph } from "@/components/ui/SocialIcons";
import { profileConfig } from "@/config/profile.config";
import { seoConfig } from "@/config/seo.config";

const PAGE_URL = `${seoConfig.siteUrl}/experience`;
const PAGE_TITLE = "Someshwar Holkar | Professional Experience";
const PAGE_DESCRIPTION =
  "Explore Someshwar Holkar's professional journey, including his software development role at Inficom AI Solutions and previous full-stack development experience at Devanta Tech.";

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/experience",
  },
  openGraph: {
    type: "profile",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: seoConfig.siteName,
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
  },
};

export default function ExperiencePage() {
  const personId = `${seoConfig.siteUrl}#person`;

  // References the existing homepage #person entity (no duplicate Person schema)
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${PAGE_URL}#profile`,
        url: PAGE_URL,
        name: PAGE_TITLE,
        description: PAGE_DESCRIPTION,
        isPartOf: { "@id": `${seoConfig.siteUrl}#website` },
        mainEntity: { "@id": personId },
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
            name: "Experience",
            item: PAGE_URL,
          },
        ],
      },
    ],
  };

  const currentRole = profileConfig.employment.find((e) => e.isCurrent);
  const previousRoles = profileConfig.employment.filter((e) => !e.isCurrent);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article className="w-full bg-background pt-24 pb-16 text-foreground sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-muted"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground">Experience</span>
          </nav>

          <header className="mt-5 max-w-[66ch]">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-accent">
              Professional History
            </p>
            <h1 className="type-display mt-2 text-foreground">
              Professional <span className="text-accent">Experience</span>
            </h1>
            <p className="type-body mt-4 text-muted">
              {profileConfig.fullName} ({profileConfig.displayName}) is a{" "}
              {profileConfig.title} with {profileConfig.totalExperience} of
              software development experience, serving clients across{" "}
              {profileConfig.serviceArea}.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={profileConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-bold text-foreground transition-colors hover:border-accent/45 hover:bg-accent-soft"
              >
                <LinkedInGlyph className="h-4 w-4 text-accent" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </a>
              <a
                href={profileConfig.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-bold text-foreground transition-colors hover:border-accent/45 hover:bg-accent-soft"
              >
                <GitHubGlyph className="h-4 w-4 text-accent" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </a>
              <Link
                href="/my-work"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-cta px-4 text-sm font-bold text-white transition-colors hover:bg-cta-hover"
              >
                <span>View Projects</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </header>

          {/* Employment Timeline */}
          <section aria-labelledby="timeline-heading" className="mt-14">
            <h2 id="timeline-heading" className="type-chapter text-foreground">
              Employment Timeline
            </h2>

            <ol className="mt-6 space-y-4">
              {[...(currentRole ? [currentRole] : []), ...previousRoles].map(
                (entry) => (
                  <li
                    key={`${entry.company}-${entry.startDate}`}
                    className="rounded-2xl border border-border bg-surface p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-accent/20 bg-accent-soft text-accent"
                        >
                          <Briefcase className="h-5 w-5" strokeWidth={1.75} />
                        </span>
                        <div>
                          <h3 className="font-display text-lg font-bold leading-snug text-foreground">
                            {entry.designation}
                          </h3>
                          <p className="mt-0.5 text-sm font-medium text-accent">
                            {entry.company}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {entry.isCurrent && (
                          <span className="rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                            Current
                          </span>
                        )}
                        <span className="text-xs font-medium text-muted">
                          {entry.startDate} – {entry.endDate}
                        </span>
                      </div>
                    </div>

                    {entry.responsibilities && entry.responsibilities.length > 0 && (
                      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
                        {entry.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              )}
            </ol>
          </section>

          {/* Skills & Education */}
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <section className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="type-chapter text-foreground">Technical Skills</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {profileConfig.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-lg border border-border bg-surface-subtle px-3 py-1.5 text-xs font-semibold text-foreground"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Practical AI integration experience:{" "}
                <span className="font-semibold text-foreground">
                  {profileConfig.aiIntegrationExperience}
                </span>{" "}
                (developing expertise alongside core full-stack engineering).
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-accent/20 bg-accent-soft text-accent"
                >
                  <GraduationCap className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="type-chapter text-foreground">Education</h2>
                  <p className="mt-0.5 text-sm font-semibold text-muted">
                    {profileConfig.education}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <p className="text-sm font-medium text-muted">
                  Interested in working together on a web, mobile, desktop, or
                  TV application?
                </p>
                <Link
                  href="/contact"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-accent-hover"
                >
                  <span>Start a project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </article>

      <Footer />
    </>
  );
}
