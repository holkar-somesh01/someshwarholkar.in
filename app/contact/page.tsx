import type { Metadata } from "next";
import { ContactSection } from "@/components/sections/ContactSection";
import { Footer } from "@/components/layout/Footer";
import { profileConfig } from "@/config/profile.config";
import { seoConfig } from "@/config/seo.config";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${profileConfig.displayName} for website, mobile app, desktop software, and TV application development across ${profileConfig.serviceArea}.`,
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    type: "website",
    title: `Contact | ${profileConfig.displayName}`,
    description: `Start a project with ${profileConfig.displayName} — email, WhatsApp, and LinkedIn.`,
    url: `${seoConfig.siteUrl}/contact`,
  },
};

export default function ContactPage() {
  return (
    <>
      <ContactSection asPage />
      <Footer />
    </>
  );
}
