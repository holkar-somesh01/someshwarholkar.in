import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkedInGlyph } from "@/components/ui/SocialIcons";
import { profileConfig } from "@/config/profile.config";

interface ContactSectionProps {
  readonly asPage?: boolean;
}

const CONTACT_ITEMS = [
  {
    id: "email",
    label: "Email",
    value: profileConfig.email,
    href: `mailto:${profileConfig.email}`,
    external: false,
    Icon: Mail,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    value: profileConfig.phone,
    href: profileConfig.social.whatsapp,
    external: true,
    Icon: MessageCircle,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    value: "Someshwar Holkar",
    href: profileConfig.social.linkedin,
    external: true,
    Icon: LinkedInGlyph,
  },
] as const;

export function ContactSection({ asPage = false }: ContactSectionProps) {
  const HeadingTag = asPage ? "h1" : "h2";

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`relative w-full scroll-mt-16 bg-background text-foreground ${
        asPage ? "pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24" : "border-t border-border"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
          <div>
            {asPage ? (
              <div>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-[1.5px] w-8 bg-accent"
                  />
                  <p className="text-sm font-medium text-foreground/85 sm:text-base">
                    Contact
                  </p>
                </div>
                <HeadingTag
                  id="contact-heading"
                  className="type-section mt-3 text-foreground"
                >
                  Let&apos;s build something{" "}
                  <span className="text-accent">together.</span>
                </HeadingTag>
                <p className="type-body mt-3 max-w-[46ch] text-muted">
                  Have a project in mind? Let&apos;s discuss your requirements.
                </p>
              </div>
            ) : (
              <SectionHeading
                id="contact-heading"
                eyebrow="Contact"
                title="Let's build something"
                accentWord="together."
                description="Have a project in mind? Let's discuss your requirements."
              />
            )}

            <div className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
              <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>Serving clients across {profileConfig.serviceArea}</span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profileConfig.email}?subject=${encodeURIComponent(
                  "Project Enquiry"
                )}`}
                className="group inline-flex h-11 items-center gap-1.5 rounded-xl bg-cta px-6 text-[14.5px] font-bold tracking-[-0.01em] text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-[1px] hover:bg-cta-hover hover:shadow-[0_10px_24px_-10px_rgba(99,102,241,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-0"
              >
                <span>Start a project</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-[1px] group-hover:translate-x-[1px]"
                  aria-hidden="true"
                />
              </a>

              <a
                href={profileConfig.social.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-5 text-[14.5px] font-bold tracking-[-0.01em] text-foreground transition-colors hover:border-accent/55 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <MessageCircle className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <ul
            aria-label="Direct contact channels"
            className="flex flex-col gap-3.5"
          >
            {CONTACT_ITEMS.map(({ id, label, value, href, external, Icon }) => (
              <li key={id}>
                <a
                  href={href}
                  {...(external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 transition-[border-color,box-shadow] duration-200 hover:border-accent/45 hover:shadow-[var(--shadow-card)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-accent/20 bg-accent-soft text-accent"
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-[0.06em] text-muted">
                        {label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-[15px]">
                        {value}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
