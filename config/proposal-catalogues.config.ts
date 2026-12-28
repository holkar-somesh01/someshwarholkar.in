import type { RequirementId, ServiceId } from "@/config/services.config";

export type ProposalType = RequirementId;
export type ServiceChapterId = ServiceId;
export type PricingModel =
  | "custom-quote"
  | "feature-based"
  | "monthly-or-task";

export interface PricingConfig {
  readonly currency: "INR";
  readonly pricingModel: PricingModel;
  readonly startingPrice?: number;
  readonly estimatedRange?: string;
  readonly customQuoteText: string;
  readonly deliveryTimeline: string;
  readonly scopeNote?: string;
}

export interface SupportPolicy {
  readonly heading: string;
  readonly durationLabel: string;
  readonly included: readonly string[];
  readonly excluded: readonly string[];
}

export interface ProposalPage {
  readonly pageNumber: number; // 1..6
  readonly side: "left" | "right";
  readonly chapterId: ServiceChapterId;
  readonly chapterLabel: string;
  readonly title: string;
  readonly description?: string;
  readonly features?: readonly string[];
  readonly pricing?: PricingConfig;
  readonly support?: SupportPolicy;
  readonly ctaLabel?: string;
  readonly projectType?: string;
}

export interface ServiceChapter {
  readonly id: ServiceChapterId;
  readonly label: string;
  readonly bookmarkColor: string;
  readonly spreadIndex: 0 | 1 | 2;
  readonly leftPage: ProposalPage;
  readonly rightPage: ProposalPage;
}

export interface ProposalCatalogue {
  readonly id: ProposalType;
  readonly label: string;
  readonly chapters: readonly [ServiceChapter, ServiceChapter, ServiceChapter];
}

const NEW_PROJECT_COMMON_EXCLUSIONS: readonly string[] = [
  "New features or major scope changes",
  "Domain registration and hosting charges",
  "Paid third-party APIs and app store fees",
  "External infrastructure charges",
];

/**
 * Centralized typed configuration for all 3 leather proposal catalogues:
 * 3 files × 3 service chapters × 2 pages per chapter = 18 configurable pages.
 *
 * Commercial prices are intentionally unpopulated (`startingPrice` omitted)
 * until owner-confirmed rates are supplied. Currency is configured as INR.
 */
export const PROPOSAL_CATALOGUES: Record<ProposalType, ProposalCatalogue> = {
  "new-project": {
    id: "new-project",
    label: "New Project",
    chapters: [
      {
        id: "web-development",
        label: "Website",
        bookmarkColor: "#3435d5",
        spreadIndex: 0,
        leftPage: {
          pageNumber: 1,
          side: "left",
          chapterId: "web-development",
          chapterLabel: "Website",
          title: "Build a New Website",
          description: "A modern website designed around your business.",
          projectType: "New website or web application",
          features: [
            "Responsive website design",
            "Business-specific pages",
            "Contact and enquiry integration",
            "SEO-friendly foundation",
            "Admin panel if included in the agreed scope",
            "Backend and database integration if required",
            "Testing and deployment",
          ],
        },
        rightPage: {
          pageNumber: 2,
          side: "right",
          chapterId: "web-development",
          chapterLabel: "Website",
          title: "Website Pricing & Support",
          projectType: "New website or web application",
          pricing: {
            currency: "INR",
            pricingModel: "custom-quote",
            customQuoteText: "Request a Quote",
            deliveryTimeline: "Confirmed after requirement discussion.",
            scopeNote: "Based on project requirements and agreed pages.",
          },
          support: {
            heading: "Post-Launch Support",
            durationLabel: "Two months of free post-launch support",
            included: [
              "Bug fixes within agreed scope",
              "Technical assistance after launch",
            ],
            excluded: NEW_PROJECT_COMMON_EXCLUSIONS,
          },
          ctaLabel: "Start Website Project",
        },
      },
      {
        id: "mobile-app-development",
        label: "Mobile App",
        bookmarkColor: "#7c3aed",
        spreadIndex: 1,
        leftPage: {
          pageNumber: 3,
          side: "left",
          chapterId: "mobile-app-development",
          chapterLabel: "Mobile App",
          title: "Build a New Mobile App",
          description:
            "Cross-platform mobile development shaped around your users and workflows.",
          projectType: "New mobile application",
          features: [
            "Android and iOS development as agreed",
            "Mobile UI and UX design",
            "Authentication where required",
            "Backend and API integration",
            "Payment integration where required",
            "Notification integration where required",
            "Application testing",
            "Store submission assistance as agreed",
          ],
        },
        rightPage: {
          pageNumber: 4,
          side: "right",
          chapterId: "mobile-app-development",
          chapterLabel: "Mobile App",
          title: "Mobile App Pricing & Support",
          projectType: "New mobile application",
          pricing: {
            currency: "INR",
            pricingModel: "custom-quote",
            customQuoteText: "Request a Quote",
            deliveryTimeline: "Confirmed after requirement discussion.",
            scopeNote: "Based on platforms, screens, and integrations.",
          },
          support: {
            heading: "Post-Launch Support",
            durationLabel: "Two months of free post-launch support",
            included: [
              "In-scope bug fixes",
              "Release-related technical assistance",
            ],
            excluded: [
              "External store fees and service charges",
              ...NEW_PROJECT_COMMON_EXCLUSIONS,
            ],
          },
          ctaLabel: "Start Mobile App Project",
        },
      },
      {
        id: "custom-software",
        label: "Custom Software",
        bookmarkColor: "#0f766e",
        spreadIndex: 2,
        leftPage: {
          pageNumber: 5,
          side: "left",
          chapterId: "custom-software",
          chapterLabel: "Custom Software",
          title: "Build Custom Software",
          description:
            "Tailored software systems designed to simplify business operations.",
          projectType: "New custom software solution",
          features: [
            "Business workflow analysis",
            "Desktop, TV or web-based software",
            "Custom business management modules",
            "Backend and database development",
            "Roles and permissions where required",
            "AI and third-party integrations where required",
            "Testing and deployment",
          ],
        },
        rightPage: {
          pageNumber: 6,
          side: "right",
          chapterId: "custom-software",
          chapterLabel: "Custom Software",
          title: "Software Pricing & Support",
          projectType: "New custom software solution",
          pricing: {
            currency: "INR",
            pricingModel: "custom-quote",
            customQuoteText: "Based on project requirements",
            deliveryTimeline: "Confirmed after requirement discussion.",
            scopeNote: "Custom quotation aligned with agreed modules.",
          },
          support: {
            heading: "Post-Delivery Support",
            durationLabel: "Two months of free post-delivery support",
            included: ["In-scope bug fixes", "Technical assistance"],
            excluded: NEW_PROJECT_COMMON_EXCLUSIONS,
          },
          ctaLabel: "Start Software Project",
        },
      },
    ],
  },

  upgrade: {
    id: "upgrade",
    label: "Upgrade",
    chapters: [
      {
        id: "web-development",
        label: "Website",
        bookmarkColor: "#3435d5",
        spreadIndex: 0,
        leftPage: {
          pageNumber: 1,
          side: "left",
          chapterId: "web-development",
          chapterLabel: "Website",
          title: "Website Upgrade",
          description:
            "Enhance an existing website with stronger usability, features, and speed.",
          projectType: "Existing website improvement",
          features: [
            "Existing website review",
            "UI and UX redesign",
            "Responsive improvements",
            "New features",
            "Performance optimization",
            "Technical SEO improvements",
            "Backend improvements as required",
          ],
        },
        rightPage: {
          pageNumber: 2,
          side: "right",
          chapterId: "web-development",
          chapterLabel: "Website",
          title: "Website Upgrade Pricing",
          projectType: "Existing website improvement",
          pricing: {
            currency: "INR",
            pricingModel: "feature-based",
            customQuoteText: "Request a Quote",
            deliveryTimeline: "Confirmed after existing website review.",
            scopeNote: "Scoped strictly to agreed feature improvements.",
          },
          support: {
            heading: "Upgrade Support Terms",
            durationLabel: "Support terms for changed functionality",
            included: [
              "Fixes for issues caused by upgraded deliverables",
              "Handover guidance for newly added features",
            ],
            excluded: [
              "Unrelated legacy issues outside agreed scope",
              "Hosting, domain, or paid third-party services",
            ],
          },
          ctaLabel: "Upgrade Website",
        },
      },
      {
        id: "mobile-app-development",
        label: "Mobile App",
        bookmarkColor: "#7c3aed",
        spreadIndex: 1,
        leftPage: {
          pageNumber: 3,
          side: "left",
          chapterId: "mobile-app-development",
          chapterLabel: "Mobile App",
          title: "Mobile App Upgrade",
          description:
            "Expand or refine your live mobile application with reliable improvements.",
          projectType: "Existing mobile application improvement",
          features: [
            "Existing application review",
            "New screens and features",
            "UI improvements",
            "API integrations",
            "Payment integrations",
            "Compatibility improvements",
            "Performance optimization",
          ],
        },
        rightPage: {
          pageNumber: 4,
          side: "right",
          chapterId: "mobile-app-development",
          chapterLabel: "Mobile App",
          title: "Mobile App Upgrade Pricing",
          projectType: "Existing mobile application improvement",
          pricing: {
            currency: "INR",
            pricingModel: "feature-based",
            customQuoteText: "Request a Quote",
            deliveryTimeline: "Confirmed with agreed scope and milestones.",
            scopeNote: "Feature-based quotation based on approved changes.",
          },
          support: {
            heading: "Upgrade Support & Release",
            durationLabel: "Approved post-upgrade support terms",
            included: [
              "Testing and release assistance",
              "Fixes limited to upgraded screens and features",
            ],
            excluded: [
              "New feature additions after milestone approval",
              "App store fees and external API charges",
            ],
          },
          ctaLabel: "Upgrade Mobile App",
        },
      },
      {
        id: "custom-software",
        label: "Custom Software",
        bookmarkColor: "#0f766e",
        spreadIndex: 2,
        leftPage: {
          pageNumber: 5,
          side: "left",
          chapterId: "custom-software",
          chapterLabel: "Custom Software",
          title: "Custom Software Upgrade",
          description:
            "Modernize existing internal or business software with automation and new modules.",
          projectType: "Existing software improvement",
          features: [
            "Existing software review",
            "New business modules",
            "Workflow automation",
            "AI integrations",
            "Database improvements",
            "API integrations",
            "Performance improvements",
          ],
        },
        rightPage: {
          pageNumber: 6,
          side: "right",
          chapterId: "custom-software",
          chapterLabel: "Custom Software",
          title: "Custom Software Upgrade Pricing",
          projectType: "Existing software improvement",
          pricing: {
            currency: "INR",
            pricingModel: "custom-quote",
            customQuoteText: "Based on project requirements",
            deliveryTimeline: "Confirmed after implementation scoping.",
            scopeNote: "Custom quotation tied to agreed implementation scope.",
          },
          support: {
            heading: "Approved Support Terms",
            durationLabel: "Agreed post-upgrade support window",
            included: [
              "Stabilization support for newly deployed modules",
              "Technical handover documentation as agreed",
            ],
            excluded: [
              "Unscoped legacy module refactoring",
              "Paid AI API usage and infrastructure charges",
            ],
          },
          ctaLabel: "Upgrade Software",
        },
      },
    ],
  },

  support: {
    id: "support",
    label: "Support",
    chapters: [
      {
        id: "web-development",
        label: "Website",
        bookmarkColor: "#3435d5",
        spreadIndex: 0,
        leftPage: {
          pageNumber: 1,
          side: "left",
          chapterId: "web-development",
          chapterLabel: "Website",
          title: "Website Support",
          description:
            "Dependable technical maintenance to keep your website running smoothly.",
          projectType: "Website maintenance and support",
          features: [
            "Website bug fixes",
            "Technical maintenance",
            "Dependency updates",
            "Security improvements",
            "Deployment assistance",
            "Minor changes within agreed scope",
          ],
        },
        rightPage: {
          pageNumber: 2,
          side: "right",
          chapterId: "web-development",
          chapterLabel: "Website",
          title: "Website Support Pricing",
          projectType: "Website maintenance and support",
          pricing: {
            currency: "INR",
            pricingModel: "monthly-or-task",
            customQuoteText: "Monthly or task-based quotation",
            deliveryTimeline: "Scheduled within agreed response availability.",
            scopeNote: "Based on website complexity and maintenance needs.",
          },
          support: {
            heading: "Maintenance Scope & Terms",
            durationLabel: "Agreed response availability",
            included: [
              "Included maintenance scope as agreed",
              "Routine dependency and security checks",
            ],
            excluded: [
              "Additional work charged separately",
              "Major redesigns or new feature development",
              "Domain, hosting, and paid plugin charges",
            ],
          },
          ctaLabel: "Get Website Support",
        },
      },
      {
        id: "mobile-app-development",
        label: "Mobile App",
        bookmarkColor: "#7c3aed",
        spreadIndex: 1,
        leftPage: {
          pageNumber: 3,
          side: "left",
          chapterId: "mobile-app-development",
          chapterLabel: "Mobile App",
          title: "Mobile App Support",
          description:
            "Ongoing technical assistance for active Android and iOS applications.",
          projectType: "Mobile application maintenance and support",
          features: [
            "Bug fixing",
            "Crash investigation",
            "Compatibility improvements",
            "Dependency updates",
            "API troubleshooting",
            "Application update assistance",
          ],
        },
        rightPage: {
          pageNumber: 4,
          side: "right",
          chapterId: "mobile-app-development",
          chapterLabel: "Mobile App",
          title: "Mobile App Support Pricing",
          projectType: "Mobile application maintenance and support",
          pricing: {
            currency: "INR",
            pricingModel: "monthly-or-task",
            customQuoteText: "Monthly or task-based quotation",
            deliveryTimeline: "Scheduled per agreed update and release terms.",
            scopeNote: "Based on app architecture and release cadence.",
          },
          support: {
            heading: "Update & Release Terms",
            durationLabel: "Agreed response availability",
            included: [
              "Included maintenance scope as agreed",
              "Store update submission assistance as agreed",
            ],
            excluded: [
              "Additional feature work charged separately",
              "External store fees and paid SDK subscriptions",
            ],
          },
          ctaLabel: "Get Mobile App Support",
        },
      },
      {
        id: "custom-software",
        label: "Custom Software",
        bookmarkColor: "#0f766e",
        spreadIndex: 2,
        leftPage: {
          pageNumber: 5,
          side: "left",
          chapterId: "custom-software",
          chapterLabel: "Custom Software",
          title: "Software Support",
          description:
            "Structured troubleshooting and maintenance for business software systems.",
          projectType: "Custom software maintenance and support",
          features: [
            "Software troubleshooting",
            "Backend maintenance",
            "API maintenance",
            "Database maintenance within agreed scope",
            "Security improvements",
            "Minor enhancements",
          ],
        },
        rightPage: {
          pageNumber: 6,
          side: "right",
          chapterId: "custom-software",
          chapterLabel: "Custom Software",
          title: "Software Support Pricing",
          projectType: "Custom software maintenance and support",
          pricing: {
            currency: "INR",
            pricingModel: "monthly-or-task",
            customQuoteText: "Request a Quote",
            deliveryTimeline: "Scheduled within agreed availability.",
            scopeNote: "Configurable maintenance quotation based on scope.",
          },
          support: {
            heading: "Maintenance Scope & Terms",
            durationLabel: "Agreed availability",
            included: [
              "Included technical services within scope",
              "Routine backend and API health checks",
            ],
            excluded: [
              "Additional development charges for new modules",
              "Server, cloud, and paid third-party API fees",
            ],
          },
          ctaLabel: "Get Software Support",
        },
      },
    ],
  },
};

export function getFlatPages(
  catalogue: ProposalCatalogue
): readonly ProposalPage[] {
  return catalogue.chapters.flatMap((chapter) => [
    chapter.leftPage,
    chapter.rightPage,
  ]);
}

export function getChapterForPageIndex(
  catalogue: ProposalCatalogue,
  pageIndex: number
): ServiceChapter {
  const spreadIndex = Math.max(0, Math.min(2, Math.floor(pageIndex / 2)));
  return catalogue.chapters[spreadIndex];
}
