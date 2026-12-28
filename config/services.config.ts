export type ServiceId =
  | "web-development"
  | "mobile-app-development"
  | "custom-software";

export type ProposalServiceSelection = ServiceId | "not-sure";

export type RequirementId = "new-project" | "upgrade" | "support";

export interface ServiceDefinition {
  readonly id: ServiceId;
  readonly title: string;
  readonly description: string;
  readonly offerings: readonly string[];
  readonly technologies: readonly string[];
  readonly previewType: "web" | "mobile" | "software";
  readonly previewCaption: string;
}

export interface ProposalDefinition {
  readonly id: RequirementId;
  readonly title: string;
  readonly shortDescription: string;
  readonly ctaLabel: string;
  readonly assetPath: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
}

export interface ProposalContent {
  readonly title: string;
  readonly serviceLabel: string;
  readonly requirementLabel: string;
  readonly projectType: string;
  readonly bestSuitedFor: string;
  readonly details: readonly string[];
  readonly pricing: string;
  readonly timeline: string;
  readonly ctaLabel: string;
}

export interface EnquiryContextData {
  readonly serviceSelection: ProposalServiceSelection;
  readonly serviceLabel: string;
  readonly requirementId?: RequirementId;
  readonly requirementLabel?: string;
  readonly proposalTitle?: string;
  readonly projectType?: string;
}

/**
 * Shared reference coordinate system for the Services & Solutions desktop scene
 * (`public/images/services/services-bg-dark.webp` and `services-bg-light.webp`, 1672x941).
 */
export const SERVICES_STAGE = {
  width: 1672,
  height: 941,
} as const;

export const SERVICES_MOBILE_STAGE = {
  width: 1122,
  height: 1402,
} as const;

/**
 * Verified existing studio background assets for the Services section.
 * Only assets confirmed on disk are referenced here.
 */
export const SERVICES_BACKGROUNDS = {
  dark: "/images/services/services-desktop-left-dark.webp",
  light: "/images/services/services-desktop-left-light.webp",
  mobileDark: "/images/services/services-mobile-dark.webp",
  mobileLight: "/images/services/services-mobile-light.webp",
} as const;

export const DEFAULT_SERVICE_ID: ServiceId = "web-development";

export const STANDARD_PRICING_TEXT = "Based on your project requirements.";
export const STANDARD_TIMELINE_TEXT = "Confirmed after requirement discussion.";

export const SERVICES_LIST: readonly ServiceDefinition[] = [
  {
    id: "web-development",
    title: "Web Development",
    description:
      "Responsive websites and scalable web applications tailored to your business.",
    offerings: [
      "Business websites",
      "E-commerce platforms",
      "Educational websites",
      "Custom web applications",
      "Admin dashboards",
      "CRM systems",
      "API integrations",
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
    previewType: "web",
    previewCaption: "Responsive website preview",
  },
  {
    id: "mobile-app-development",
    title: "Mobile App Development",
    description:
      "Cross-platform mobile applications designed around real-world business requirements.",
    offerings: [
      "Android applications",
      "iOS applications",
      "Educational applications",
      "Business applications",
      "OTT applications",
      "Payment gateway integrations",
      "Notification integrations",
    ],
    technologies: ["React Native", "Expo", "TypeScript", "REST APIs"],
    previewType: "mobile",
    previewCaption: "Mobile app and dashboard preview",
  },
  {
    id: "custom-software",
    title: "Custom Software",
    description:
      "Tailored software solutions to simplify business operations, automate workflows and connect systems.",
    offerings: [
      "Desktop applications",
      "Smart TV applications",
      "CRM and management systems",
      "AI integrations",
      "Backend development",
      "Business automation",
    ],
    technologies: [
      "Electron.js",
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "MySQL",
    ],
    previewType: "software",
    previewCaption: "Business software interface preview",
  },
];

export const PROPOSAL_SERVICE_OPTIONS: readonly {
  readonly id: ProposalServiceSelection;
  readonly label: string;
}[] = [
  { id: "web-development", label: "Web Development" },
  { id: "mobile-app-development", label: "Mobile App Development" },
  { id: "custom-software", label: "Custom Software" },
  { id: "not-sure", label: "Not sure yet" },
];

export const PROPOSALS_LIST: readonly ProposalDefinition[] = [
  {
    id: "new-project",
    title: "New Project",
    shortDescription: "Build a new website, app or software.",
    ctaLabel: "Start My Project",
    assetPath: "/services/proposals/new-project.webp",
    imageWidth: 640,
    imageHeight: 750,
  },
  {
    id: "upgrade",
    title: "Upgrade",
    shortDescription: "Improve your existing website, app or software.",
    ctaLabel: "Upgrade My Project",
    assetPath: "/services/proposals/upgrade.webp",
    imageWidth: 640,
    imageHeight: 854,
  },
  {
    id: "support",
    title: "Support",
    shortDescription: "Get maintenance and technical assistance.",
    ctaLabel: "Get Support",
    assetPath: "/services/proposals/support.webp",
    imageWidth: 640,
    imageHeight: 768,
  },
];

interface ProposalMatrixEntry {
  readonly title: string;
  readonly projectType: string;
  readonly bestSuitedFor: string;
  readonly details: readonly string[];
}

const PROPOSAL_MATRIX: Record<
  RequirementId,
  Record<ProposalServiceSelection, ProposalMatrixEntry>
> = {
  "new-project": {
    "web-development": {
      title: "Build a New Website",
      projectType: "New website or web application",
      bestSuitedFor:
        "Businesses launching a new website, portal, store or custom web application.",
      details: [
        "Business requirements discussion",
        "Responsive website design",
        "Frontend and backend development",
        "Testing",
        "Deployment and handover",
      ],
    },
    "mobile-app-development": {
      title: "Build a New Mobile App",
      projectType: "New mobile application",
      bestSuitedFor:
        "Businesses launching a new Android, iOS or cross-platform mobile application.",
      details: [
        "Application requirements",
        "UI and UX design",
        "Mobile application development",
        "Backend and API integration",
        "Application testing",
        "Store release assistance as agreed",
      ],
    },
    "custom-software": {
      title: "Build Custom Software",
      projectType: "New custom software solution",
      bestSuitedFor:
        "Teams needing tailored desktop, TV, backend or workflow management software.",
      details: [
        "Business workflow analysis",
        "Software planning",
        "Desktop, TV or web-based software development",
        "Database and API integration",
        "Testing and deployment",
      ],
    },
    "not-sure": {
      title: "Start a New Project",
      projectType: "New digital project consultation",
      bestSuitedFor:
        "Businesses with an idea who want help selecting the right platform first.",
      details: [
        "Initial requirement discovery call",
        "Platform recommendation (web, mobile or custom software)",
        "Scope and milestone planning",
        "Development and testing roadmap",
        "Deployment and handover guidance",
      ],
    },
  },
  upgrade: {
    "web-development": {
      title: "Improve Your Website",
      projectType: "Existing website improvement",
      bestSuitedFor:
        "Businesses upgrading design, features, speed or responsiveness of a live website.",
      details: [
        "Existing website review",
        "UI and UX improvements",
        "New features",
        "Performance improvements",
        "Responsive layout improvements",
        "Technical SEO improvements where appropriate",
      ],
    },
    "mobile-app-development": {
      title: "Improve Your Mobile App",
      projectType: "Existing mobile application improvement",
      bestSuitedFor:
        "Businesses expanding or polishing an existing Android or iOS application.",
      details: [
        "Existing application review",
        "New screen development",
        "New feature development",
        "Payment and API integrations",
        "Performance improvements",
        "UI improvements",
      ],
    },
    "custom-software": {
      title: "Improve Your Software",
      projectType: "Existing software improvement",
      bestSuitedFor:
        "Teams adding new capabilities, AI integrations or automation to current systems.",
      details: [
        "Existing system review",
        "New feature integration",
        "AI integrations",
        "Workflow automation",
        "Performance improvements",
      ],
    },
    "not-sure": {
      title: "Upgrade Your Existing Product",
      projectType: "Existing product improvement consultation",
      bestSuitedFor:
        "Businesses looking to improve an existing system and confirm the best approach.",
      details: [
        "Review of your current website, app or software",
        "Priority improvement recommendations",
        "Feature and integration planning",
        "Performance and usability enhancements",
        "Phased rollout guidance",
      ],
    },
  },
  support: {
    "web-development": {
      title: "Website Support",
      projectType: "Website maintenance and support",
      bestSuitedFor:
        "Businesses needing reliable ongoing care, fixes and updates for their website.",
      details: [
        "Bug fixes",
        "Website maintenance",
        "Dependency updates",
        "Deployment assistance",
        "Security improvements",
      ],
    },
    "mobile-app-development": {
      title: "Mobile App Support",
      projectType: "Mobile application maintenance and support",
      bestSuitedFor:
        "Businesses keeping an active mobile app stable across devices and OS updates.",
      details: [
        "Bug fixes",
        "Crash investigation",
        "Dependency updates",
        "Compatibility improvements",
        "Application update assistance",
      ],
    },
    "custom-software": {
      title: "Software Support",
      projectType: "Custom software maintenance and support",
      bestSuitedFor:
        "Teams requiring technical assistance for internal or customer-facing software.",
      details: [
        "Software maintenance",
        "Bug fixes",
        "API troubleshooting",
        "Database maintenance as agreed",
        "Security and performance improvements",
      ],
    },
    "not-sure": {
      title: "Technical Support & Maintenance",
      projectType: "Maintenance and technical assistance",
      bestSuitedFor:
        "Businesses needing help diagnosing issues or maintaining an existing product.",
      details: [
        "Technical issue assessment",
        "Bug fixes and troubleshooting",
        "Dependency and compatibility updates",
        "Deployment and hosting assistance",
        "Security and performance checks",
      ],
    },
  },
};

export function getServiceById(id: ServiceId): ServiceDefinition {
  return SERVICES_LIST.find((service) => service.id === id) ?? SERVICES_LIST[0];
}

export function getServiceLabel(selection: ProposalServiceSelection): string {
  return (
    PROPOSAL_SERVICE_OPTIONS.find((option) => option.id === selection)?.label ??
    "Not sure yet"
  );
}

export function getProposalById(id: RequirementId): ProposalDefinition {
  return (
    PROPOSALS_LIST.find((proposal) => proposal.id === id) ?? PROPOSALS_LIST[0]
  );
}

export function getProposalContent(
  requirementId: RequirementId,
  serviceSelection: ProposalServiceSelection
): ProposalContent {
  const proposal = getProposalById(requirementId);
  const entry = PROPOSAL_MATRIX[requirementId][serviceSelection];

  return {
    title: entry.title,
    serviceLabel: getServiceLabel(serviceSelection),
    requirementLabel: proposal.title,
    projectType: entry.projectType,
    bestSuitedFor: entry.bestSuitedFor,
    details: entry.details,
    pricing: STANDARD_PRICING_TEXT,
    timeline: STANDARD_TIMELINE_TEXT,
    ctaLabel: proposal.ctaLabel,
  };
}
