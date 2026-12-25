/**
 * Centralized TypeScript design tokens extracted from the approved Hero, About,
 * and My Work sections. Use these constants in future sections and shared UI
 * primitives so spacing, breakpoints, motion, and layering stay consistent.
 */

export const BREAKPOINTS = {
  xs: 320,
  smCompact: 360,
  mobile: 375,
  mobileLarge: 440,
  tablet: 768,
  desktop: 1024,
  laptop: 1280,
  desktopLarge: 1440,
  wide: 1920,
  ultrawide: 2560,
} as const;

export const CONTAINER = {
  maxWidth: "1440px",
  paddingX: {
    mobile: "1rem",
    tablet: "1.5rem",
    desktop: "3rem",
  },
} as const;

export const MOTION = {
  duration: {
    fastMs: 180,
    baseMs: 240,
    slowMs: 420,
  },
  easing: {
    standard: "cubic-bezier(0.22, 1, 0.36, 1)",
    smooth: "ease",
  },
} as const;

export const Z_LAYERS = {
  background: 0,
  scrim: 10,
  edgeBlend: 15,
  content: 20,
  tooltip: 30,
  navbar: 40,
  modal: 50,
} as const;

export const SECTION_TRANSITION_HEIGHTS = {
  mobile: "60px",
  tablet: "90px",
  desktop: "120px",
} as const;
