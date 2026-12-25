import type { NavigationShelfConfig } from "@/types/navigation-shelf.types";

/**
 * Configuration-driven vertical navigation shelf mounted on the far-right
 * vertical wooden slat wall panel of the developer room (1672x941 source).
 *
 * Asset status: Owner-supplied transparent WebPs belong under
 *   public/images/navigation-shelf/*.webp
 *
 * Section status:
 *   - #hero (Home), #portfolio (Portfolio), #services (Services), #contact (Contact)
 *     are all present on / and enabled.
 */
export const navigationShelfConfig: NavigationShelfConfig = {
  calibration: {
    sourceWidth: 1672,
    sourceHeight: 941,
    panelX0: 1580,
    panelX1: 1672,
    panelTopY: 148,
    panelBottomY: 540,
    minVisibleWidthPx: 66,
    minHeightPx: 180,
  },
  items: [
    {
      id: "home",
      label: "Home",
      image: "/images/navigation-shelf/home-shelf.webp",
      alt: "Home navigation shelf",
      href: "#hero",
      enabled: true,
      order: 1,
      scale: 1,
      widthRatio: 0.94,
      minViewportWidth: 1024,
    },
    {
      id: "portfolio",
      label: "Portfolio",
      image: "/images/navigation-shelf/portfolio-shelf.webp",
      alt: "Portfolio navigation shelf",
      href: "#portfolio",
      enabled: true,
      order: 2,
      scale: 1,
      widthRatio: 0.94,
      minViewportWidth: 1024,
    },
    {
      id: "services",
      label: "Services",
      image: "/images/navigation-shelf/services-shelf.webp",
      alt: "Services navigation shelf",
      href: "#services",
      enabled: true,
      order: 3,
      scale: 1,
      widthRatio: 0.94,
      minViewportWidth: 1024,
    },
    {
      id: "contact",
      label: "Contact",
      image: "/images/navigation-shelf/contact-shelf.webp",
      alt: "Contact navigation shelf",
      href: "#contact",
      enabled: true,
      order: 4,
      scale: 1,
      widthRatio: 0.94,
      minViewportWidth: 1024,
    },
  ],
};
