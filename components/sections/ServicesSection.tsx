import { ArrowUpRight, Globe, Monitor, Smartphone, Tv } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  servicesConfig,
  type ServiceIconName,
} from "@/config/services.config";

const ICON_MAP: Record<ServiceIconName, typeof Globe> = {
  globe: Globe,
  smartphone: Smartphone,
  monitor: Monitor,
  tv: Tv,
};

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative w-full scroll-mt-16 border-t border-border bg-background text-foreground"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20 lg:px-12 lg:py-24">
        <SectionHeading
          id="services-heading"
          eyebrow="Services"
          title="What I"
          accentWord="Build."
          description="Development solutions tailored to your business requirements."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-12 lg:gap-6">
          {servicesConfig.map((service) => {
            const Icon = ICON_MAP[service.icon];
            return (
              <article
                key={service.id}
                className="group flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/45 hover:shadow-[var(--shadow-card)] sm:p-7"
              >
                <div>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-accent/20 bg-accent-soft text-accent"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>

                  <h3 className="type-chapter mt-5 text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-[15px]">
                    {service.shortDescription}
                  </p>
                </div>

                <a
                  href={service.href}
                  className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-accent transition-colors hover:text-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span>Discuss your project</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
