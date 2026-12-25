export interface EnhancementFlags {
  /** Optional illustrative 5-step workflow overlay inside the laptop screen. */
  readonly developmentWorkflow: boolean;
  /** Optional CSS sticky note on the hero wall (disabled to preserve approved wall layout). */
  readonly stickyNote: boolean;
  /** Optional developer journey timeline (disabled to preserve 6-page book order). */
  readonly developerJourneyTimeline: boolean;
  /** Lightweight localStorage persistence for last visited book chapter & hints. */
  readonly readingPreferencesPersistence: boolean;
  /** Optional quick About intro block (disabled to preserve approved left-column spacing). */
  readonly quickAboutIntroduction: boolean;
  /** Optional extra CSS surface/highlight refinements (disabled by default to keep approved look). */
  readonly environmentalRefinements: boolean;
}

/**
 * Centralized feature flags for additive Hero and About enhancements.
 * Setting all flags to `false` restores the exact prior approved experience.
 */
export const enhancementFlags: EnhancementFlags = {
  developmentWorkflow: false,
  stickyNote: false,
  developerJourneyTimeline: false,
  readingPreferencesPersistence: true,
  quickAboutIntroduction: false,
  environmentalRefinements: false,
};

export interface WorkflowStepItem {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
}

export const developmentWorkflowSteps: readonly WorkflowStepItem[] = [
  {
    id: "requirements",
    label: "Understanding requirements",
    detail: "Clarifying goals, users, and constraints.",
  },
  {
    id: "architecture",
    label: "Planning architecture",
    detail: "Choosing a simple, maintainable structure.",
  },
  {
    id: "development",
    label: "Developing the application",
    detail: "Building clean web and mobile features.",
  },
  {
    id: "testing",
    label: "Testing and refinement",
    detail: "Verifying behavior, responsiveness, and edge cases.",
  },
  {
    id: "deployment",
    label: "Deployment",
    detail: "Shipping reliably and supporting iteration.",
  },
];

export const stickyNoteContent = {
  title: "Currently exploring:",
  items: [
    "Scalable applications",
    "Business automation",
    "Mobile experiences",
  ],
} as const;

export const developerJourneyItems = [
  {
    id: "software-engineering",
    title: "Software engineering",
    description:
      "Focusing on practical problem solving, clarity, and maintainable code.",
  },
  {
    id: "full-stack",
    title: "Full stack development",
    description:
      "Building complete web applications across interface, API, and data layers.",
  },
  {
    id: "mobile",
    title: "Mobile development",
    description:
      "Creating responsive mobile experiences tailored to everyday usability.",
  },
  {
    id: "freelance",
    title: "Freelance development",
    description:
      "Collaborating with businesses and startups from requirements to delivery.",
  },
] as const;

export const quickAboutIntroContent = {
  summary:
    "I'm Someshwar Holkar, a developer focused on turning business requirements into reliable digital products.",
  pillars: [
    "Full Stack Development",
    "Mobile App Development",
    "Freelance Software Solutions",
  ],
} as const;
