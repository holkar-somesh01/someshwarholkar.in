import { portfolioConfig } from "@/config/portfolio.config";
import { MyWorkSection } from "@/components/sections/MyWorkSection";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Minimal, design-system-consistent section containers providing valid
 * same-page anchor targets (#portfolio, #services, #contact) for the
 * interactive navigation shelf. Uses zero fabricated projects, metrics,
 * testimonials, or contact details.
 */
export function PortfolioSections() {
  const contact = portfolioConfig.contact;
  const hasContactDetails = Boolean(
    contact?.href || contact?.email || contact?.phone
  );

  return (
    <div className="w-full bg-background text-foreground">
      <MyWorkSection />

      <section
        id="services"
        aria-labelledby="services-heading"
        className="scroll-mt-16 border-t border-border"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 sm:py-24 lg:px-12">
          <SectionHeading
            id="services-heading"
            title="Services"
            description={portfolioConfig.description}
          />
        </div>
      </section>

      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="scroll-mt-16 border-t border-border"
      >
        <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 sm:py-24 lg:px-12">
          <SectionHeading id="contact-heading" title="Contact" />
          {hasContactDetails ? (
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-accent">
              {contact?.href && (
                <a href={contact.href} className="hover:underline">
                  {contact.label ?? "Start a project"}
                </a>
              )}
              {contact?.email && (
                <a href={`mailto:${contact.email}`} className="hover:underline">
                  {contact.email}
                </a>
              )}
              {contact?.phone && (
                <a href={`tel:${contact.phone}`} className="hover:underline">
                  {contact.phone}
                </a>
              )}
            </div>
          ) : (
            <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-muted sm:text-base">
              Contact details will be published here soon.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
