import { MyWorkSection } from "@/components/sections/MyWorkSection";
import { ServicesContactBridge } from "@/components/sections/ServicesContactBridge";
import { Footer } from "@/components/layout/Footer";

/**
 * Remaining portfolio sections below About:
 * My Work (#portfolio), Services (#services), Contact (#contact), and Footer.
 */
export function PortfolioSections() {
  return (
    <div className="w-full bg-background text-foreground">
      <MyWorkSection />
      <ServicesContactBridge />
      <Footer />
    </div>
  );
}
