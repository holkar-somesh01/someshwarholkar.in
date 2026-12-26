export type ServiceId =
  | "web-development"
  | "mobile-app-development"
  | "custom-software";

export type PlanId =
  | "fixed-scope"
  | "dedicated-development"
  | "ongoing-support";

export interface ServiceOfferingConfig {
  readonly id: ServiceId;
  readonly title: string;
  readonly description: string;
  readonly offerings: readonly string[];
  readonly technologies: readonly string[];
  readonly previewLabel: string;
  readonly previewHeadline: string;
  readonly previewTagline: string;
  readonly previewMetrics: readonly string[];
}

export interface ProposalPlanConfig {
  readonly id: PlanId;
  readonly tabLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly bestSuitedFor: string;
  readonly features: readonly string[];
  readonly pricing: string;
  readonly ctaLabel: string;
}

/**
 * Shared reference coordinate system for the Services & Plans desktop scene
 * (`public/images/services/services-bg-dark.webp`, 1672x941).
 */
export const SERVICES_STAGE = {
  width: 1672,
  height: 941,
} as const;

export const SERVICES_BACKGROUNDS = {
  dark: "/images/services/services-bg-dark.webp",
  light: "/images/services/services-bg-light.webp",
  mobileDark: "/images/services/services-mobile-dark.webp",
  mobileLight: "/images/services/services-mobile-light.webp",
} as const;

export const DEFAULT_SERVICE_ID: ServiceId = "web-development";

export const SERVICES_LIST: readonly ServiceOfferingConfig[] = [
  {
    id: "web-development",
    title: "Web Development",
    description:
      "Responsive websites and scalable web applications tailored to your business.",
    offerings: [
      "Business and corporate websites",
      "E-commerce websites",
      "Custom web applications",
      "Admin dashboards and CRM systems",
      "Educational platforms",
      "REST API development",
    ],
    technologies: [
      "Next.js",
      "React.js",
      "TypeScript",
      "Node.js",
      "Express.js",
      "MongoDB",
      "MySQL",
    ],
    previewLabel: "Web Platform",
    previewHeadline: "Responsive Web App",
    previewTagline: "Business portals, stores & dashboards",
    previewMetrics: ["SEO Ready", "Fast UI", "API Driven"],
  },
  {
    id: "mobile-app-development",
    title: "Mobile App Development",
    description:
      "Cross-platform mobile applications designed for a smooth and reliable user experience.",
    offerings: [
      "Android applications",
      "iOS applications",
      "Educational applications",
      "Business applications",
      "OTT applications",
      "Payment gateway integrations",
      "Notification and API integrations",
    ],
    technologies: ["React Native", "Expo", "TypeScript", "REST APIs"],
    previewLabel: "Mobile App",
    previewHeadline: "Android & iOS App",
    previewTagline: "Cross-platform mobile experiences",
    previewMetrics: ["Android", "iOS", "Push Alerts"],
  },
  {
    id: "custom-software",
    title: "Custom Software",
    description:
      "Tailored software solutions that simplify business operations and automate workflows.",
    offerings: [
      "Desktop applications",
      "Smart TV applications",
      "CRM and management software",
      "AI API integrations",
      "Business automation",
      "Backend and database development",
    ],
    technologies: [
      "Electron.js",
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "MySQL",
    ],
    previewLabel: "Custom Systems",
    previewHeadline: "Desktop, TV & Backend",
    previewTagline: "Workflows & business automation",
    previewMetrics: ["Desktop", "Smart TV", "Automation"],
  },
];

export const PROPOSAL_PLANS: readonly ProposalPlanConfig[] = [
  {
    id: "fixed-scope",
    tabLabel: "01",
    title: "Fixed Scope",
    subtitle: "Project-based development",
    bestSuitedFor: "Businesses with clearly defined project requirements.",
    features: [
      "Requirement analysis",
      "Defined project scope",
      "Agreed deliverables and milestones",
      "Development and testing",
      "Deployment and handover",
    ],
    pricing: "Custom project quotation",
    ctaLabel: "Request Project Quote",
  },
  {
    id: "dedicated-development",
    tabLabel: "02",
    title: "Dedicated Development",
    subtitle: "Flexible development partnership",
    bestSuitedFor: "Businesses requiring ongoing feature development.",
    features: [
      "Agreed development capacity",
      "Flexible feature development",
      "Regular progress updates",
      "Iterative improvements",
      "Ongoing technical collaboration",
    ],
    pricing: "Based on agreed scope and availability",
    ctaLabel: "Discuss Development Needs",
  },
  {
    id: "ongoing-support",
    tabLabel: "03",
    title: "Ongoing Support",
    subtitle: "Software maintenance and improvement",
    bestSuitedFor: "Businesses with existing websites or applications.",
    features: [
      "Bug fixes",
      "Software updates",
      "Performance improvements",
      "Deployment assistance",
      "Minor enhancements within agreed scope",
    ],
    pricing: "Custom maintenance agreement",
    ctaLabel: "Request Support Plan",
  },
];
