import type { ServiceId } from "@/config/services.config";

export interface DemoTimingConfig {
  readonly stepDurationMs: number;
  readonly transitionDurationMs: number;
  readonly replayDelayMs: number;
}

export interface DemoStepMeta {
  readonly id: string;
  readonly label: string;
  readonly monitorLabel: string;
  readonly phoneLabel: string;
}

export const DEMO_TIMING: DemoTimingConfig = {
  stepDurationMs: 3000,
  transitionDurationMs: 350,
  replayDelayMs: 3000,
};

/**
 * Synchronized 4-step illustrative demonstration metadata for both the
 * monitor and smartphone screens. All visuals are clearly illustrative UI
 * demonstrations (not fabricated client analytics or testimonials).
 */
export const SERVICE_DEMO_STEPS: Record<ServiceId, readonly DemoStepMeta[]> = {
  "web-development": [
    {
      id: "hero",
      label: "Hero",
      monitorLabel: "Business website hero preview",
      phoneLabel: "Mobile website hero preview",
    },
    {
      id: "services",
      label: "Services",
      monitorLabel: "Business website services section",
      phoneLabel: "Mobile website services section",
    },
    {
      id: "features",
      label: "Features",
      monitorLabel: "Website capabilities overview",
      phoneLabel: "Mobile website capabilities view",
    },
    {
      id: "contact",
      label: "Contact",
      monitorLabel: "Website enquiry form preview",
      phoneLabel: "Mobile website enquiry form",
    },
  ],
  "mobile-app-development": [
    {
      id: "overview-login",
      label: "Sign In",
      monitorLabel: "App management console overview",
      phoneLabel: "Mobile application sign-in screen",
    },
    {
      id: "users-home",
      label: "Home",
      monitorLabel: "User management directory",
      phoneLabel: "Mobile application home screen",
    },
    {
      id: "content-browse",
      label: "Browse",
      monitorLabel: "Application content management",
      phoneLabel: "Mobile content browsing screen",
    },
    {
      id: "reports-profile",
      label: "Profile",
      monitorLabel: "Application activity summary",
      phoneLabel: "Mobile user profile screen",
    },
  ],
  "custom-software": [
    {
      id: "overview",
      label: "Overview",
      monitorLabel: "Business operations overview",
      phoneLabel: "Companion business summary",
    },
    {
      id: "customers",
      label: "Customers",
      monitorLabel: "Customer records management",
      phoneLabel: "Companion recent activity",
    },
    {
      id: "projects",
      label: "Projects",
      monitorLabel: "Project and task management",
      phoneLabel: "Companion pending tasks",
    },
    {
      id: "automation",
      label: "Automation",
      monitorLabel: "Workflow automation and reports",
      phoneLabel: "Companion system notifications",
    },
  ],
};
