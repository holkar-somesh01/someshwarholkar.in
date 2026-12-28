import type { EnquiryContextData } from "@/config/services.config";

export type ProjectTypeOption =
  | "Business Website"
  | "E-commerce Website"
  | "Mobile Application"
  | "Custom Software"
  | "CRM / ERP"
  | "Desktop Application"
  | "TV Application"
  | "AI Integration"
  | "Existing Project Upgrade"
  | "Maintenance & Support"
  | "Other / Not sure yet";

export const CONTACT_PROJECT_TYPES: readonly ProjectTypeOption[] = [
  "Business Website",
  "E-commerce Website",
  "Mobile Application",
  "Custom Software",
  "CRM / ERP",
  "Desktop Application",
  "TV Application",
  "AI Integration",
  "Existing Project Upgrade",
  "Maintenance & Support",
  "Other / Not sure yet",
];

export type EnquiryFormState =
  | "IDLE"
  | "VALIDATING"
  | "SUBMITTING"
  | "SUCCESS"
  | "ERROR";

export function mapEnquiryToProjectType(
  enquiry?: EnquiryContextData | null
): ProjectTypeOption | "" {
  if (!enquiry) return "";
  if (enquiry.requirementId === "support") return "Maintenance & Support";
  if (enquiry.requirementId === "upgrade") return "Existing Project Upgrade";
  if (enquiry.serviceSelection === "web-development") return "Business Website";
  if (enquiry.serviceSelection === "mobile-app-development") {
    return "Mobile Application";
  }
  if (enquiry.serviceSelection === "custom-software") return "Custom Software";
  return "Other / Not sure yet";
}
