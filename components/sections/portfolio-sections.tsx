import { MyWorkSection } from "@/components/sections/MyWorkSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/layout/Footer";

/**
 * Remaining portfolio sections below About:
 * My Work (#portfolio), Services (#services), Contact (#contact), and Footer.
 */
export function PortfolioSections() {
  return (
    <div className="w-full bg-background text-foreground">
      <MyWorkSection />
      <ServicesSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
