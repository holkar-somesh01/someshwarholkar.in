import { portfolioConfig } from "@/config/portfolio.config";

export interface PhoneCorner {
  readonly x: number;
  readonly y: number;
}

export interface PhoneScreenQuad {
  readonly topLeft: PhoneCorner;
  readonly topRight: PhoneCorner;
  readonly bottomRight: PhoneCorner;
  readonly bottomLeft: PhoneCorner;
}

export interface SocialProfileConfig {
  readonly linkedin?: string;
  readonly github?: string;
  readonly instagram?: string;
  readonly email?: string;
  readonly resumeUrl?: string;
  readonly whatsapp?: string;
}

const whatsappDigits = portfolioConfig.contact?.phone?.replace(/\D/g, "");

/**
 * Centralized social profile configuration for the interactive desk phone.
 * Contact email and WhatsApp derive directly from `portfolioConfig.contact`
 * to prevent duplicate source-of-truth values.
 */
export const socialProfileConfig: SocialProfileConfig = {
  linkedin: "https://www.linkedin.com/in/someshwar-holkar-827a4b272",
  github: "https://github.com/holkar-somesh01",
  instagram: "https://www.instagram.com/someshwarholkar.in",
  email: portfolioConfig.contact?.email,
  resumeUrl: portfolioConfig.resumeUrl,
  whatsapp: whatsappDigits ? `https://wa.me/${whatsappDigits}` : undefined,
};

/**
 * Measured inner bezel corners (normalized to 1672x941 desk backgrounds).
 * Both dark and light desk images share identical phone geometry; stored
 * separately so each theme can be independently recalibrated if replaced.
 */
export const PHONE_SCREEN_CALIBRATION: {
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  readonly virtualWidth: number;
  readonly virtualHeight: number;
  readonly dark: PhoneScreenQuad;
  readonly light: PhoneScreenQuad;
} = {
  sourceWidth: 1672,
  sourceHeight: 941,
  virtualWidth: 236,
  virtualHeight: 468,
  dark: {
    topLeft: { x: 0.842173, y: 0.448252 },
    topRight: { x: 0.923399, y: 0.421068 },
    bottomRight: { x: 0.992982, y: 0.669071 },
    bottomLeft: { x: 0.900271, y: 0.696413 },
  },
  light: {
    topLeft: { x: 0.842173, y: 0.448252 },
    topRight: { x: 0.923399, y: 0.421068 },
    bottomRight: { x: 0.992982, y: 0.669071 },
    bottomLeft: { x: 0.900271, y: 0.696413 },
  },
};
