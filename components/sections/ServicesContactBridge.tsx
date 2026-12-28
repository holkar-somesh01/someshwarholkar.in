"use client";

import { useState } from "react";
import type { EnquiryContextData } from "@/config/services.config";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ContactSection } from "@/components/sections/ContactSection";

/**
 * Thin client bridge passing selected Services / Proposal context into
 * the existing ContactSection via in-memory state (never URL query params).
 */
export function ServicesContactBridge() {
  const [enquiry, setEnquiry] = useState<EnquiryContextData | null>(null);

  return (
    <>
      <ServicesSection onSelectEnquiry={setEnquiry} />
      <ContactSection
        enquiry={enquiry}
        onClearEnquiry={() => setEnquiry(null)}
      />
    </>
  );
}
