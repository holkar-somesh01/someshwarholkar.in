export interface AlphaBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ShelfPosition {
  readonly row: 0 | 1;
  readonly col: 0 | 1 | 2;
  readonly centerX: number;
  readonly floorY: number;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly alpha: AlphaBounds;
}

export type ProjectPublicationStatus = "published" | "draft";

export interface PortfolioProject {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly projectName: string;
  readonly category: string;
  readonly sectorCategory: string;
  readonly platforms: readonly string[];
  readonly description: string;
  readonly projectOverview: string;
  readonly problemStatement?: string;
  readonly developerContribution?: string;
  readonly implementedFeatures?: readonly string[];
  readonly technologies?: readonly string[];
  readonly screenshots?: readonly string[];
  /** Optimized transparent WebP asset served at runtime. */
  readonly image: string;
  readonly existingShelfImage: string;
  /** Original supplied transparent PNG asset preserved locally. */
  readonly sourceImage: string;
  readonly url: string;
  readonly officialWebsiteUrl?: string;
  readonly playStoreUrl?: string;
  readonly githubUrl?: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly targetQueries: readonly string[];
  readonly relatedServices: readonly string[];
  readonly publicationStatus: ProjectPublicationStatus;
  readonly verifiedInformation: boolean;
  readonly shelfPosition: ShelfPosition;
  readonly featured: boolean;
}

export interface ShelfStageConfig {
  readonly width: number;
  readonly height: number;
  readonly maxVisibleObjectWidth: number;
  readonly maxVisibleObjectHeight: number;
}

export interface ExhibitGeometry {
  /** Interactive hit box tightly matching the visible alpha bounds (% of stage). */
  readonly boxLeftPct: number;
  readonly boxTopPct: number;
  readonly boxWidthPct: number;
  readonly boxHeightPct: number;
  /** Inner full image offset & size (% of interactive hit box). */
  readonly imgLeftPct: number;
  readonly imgTopPct: number;
  readonly imgWidthPct: number;
  readonly imgHeightPct: number;
}

export const MAX_FEATURED_PROJECTS = 6;

/**
 * Shared reference coordinate system for BOTH studio backgrounds
 * (`studio-dark` and `studio-light`, 1672x941) and all 6 shelf exhibits.
 * Values calibrated from `shelf-layout.json`.
 */
export const SHELF_STAGE: ShelfStageConfig = {
  width: 1672,
  height: 941,
  maxVisibleObjectWidth: 314,
  maxVisibleObjectHeight: 205,
};

export const MY_WORK_BACKGROUNDS = {
  dark: {
    avif: "/images/my-work/backgrounds/studio-dark.avif",
    webp: "/images/my-work/backgrounds/studio-dark.webp",
    png: "/images/my-work/backgrounds/studio-dark.png",
  },
  light: {
    avif: "/images/my-work/backgrounds/studio-light.avif",
    webp: "/images/my-work/backgrounds/studio-light.webp",
    png: "/images/my-work/backgrounds/studio-light.png",
  },
} as const;

/**
 * Verified portfolio projects displayed inside the 2x3 wooden studio shelf
 * and on indexable `/my-work/[slug]` case study pages.
 * Only owner-confirmed facts are stored; unverified metrics, testimonials,
 * and technical claims are intentionally omitted.
 */
export const portfolioProjects: readonly PortfolioProject[] = [
  {
    id: "ayurdnyanam",
    slug: "ayurdnyanam",
    title: "Ayurdnyanam",
    projectName: "Ayurdnyanam",
    category: "Website and mobile app",
    sectorCategory: "Education",
    platforms: ["Website", "Mobile Application"],
    description: "Website and mobile app for Ayurdnyanam.",
    projectOverview:
      "Ayurdnyanam is an education-focused project spanning both a public website and a mobile application.",
    image: "/images/my-work/objects/ayurdnyanam.webp",
    existingShelfImage: "/images/my-work/objects/ayurdnyanam.webp",
    sourceImage: "/images/my-work/objects/ayurdnyanam.png",
    url: "https://ayurdnyanam.com",
    officialWebsiteUrl: "https://ayurdnyanam.com",
    seoTitle: "Ayurdnyanam Website & Mobile App | Case Study by Someshwar Holkar",
    seoDescription:
      "Explore Someshwar Holkar's portfolio entry for the Ayurdnyanam educational website and mobile application.",
    targetQueries: [
      "Ayurdnyanam",
      "Ayurdnyanam website developer",
      "Ayurdnyanam mobile app developer",
      "Educational app development",
    ],
    relatedServices: ["Website Development", "Mobile Application Development"],
    publicationStatus: "published",
    verifiedInformation: true,
    featured: true,
    shelfPosition: {
      row: 0,
      col: 0,
      centerX: 667,
      floorY: 443,
      imageWidth: 1754,
      imageHeight: 897,
      alpha: { x: 63, y: 114, width: 1584, height: 727 },
    },
  },
  {
    id: "jai-babaji-gurukul",
    slug: "jai-babaji-gurukul",
    title: "Jai Babaji Gurukul",
    projectName: "Jai Babaji Gurukul",
    category: "Website",
    sectorCategory: "Education",
    platforms: ["Website"],
    description: "Website for Jai Babaji Gurukul.",
    projectOverview:
      "Jai Babaji Gurukul is an educational institution website featured in Someshwar Holkar's portfolio.",
    image: "/images/my-work/objects/jai-babaji-gurukul.webp",
    existingShelfImage: "/images/my-work/objects/jai-babaji-gurukul.webp",
    sourceImage: "/images/my-work/objects/jai-babaji-gurukul.png",
    url: "https://www.jaibabajigurukul.com",
    officialWebsiteUrl: "https://www.jaibabajigurukul.com",
    seoTitle: "Jai Babaji Gurukul Website | Case Study by Someshwar Holkar",
    seoDescription:
      "Portfolio overview for the Jai Babaji Gurukul educational website by Software Developer Someshwar Holkar.",
    targetQueries: [
      "Jai Babaji Gurukul website",
      "Gurukul Verul website developer",
      "School website development",
    ],
    relatedServices: ["Website Development"],
    publicationStatus: "published",
    verifiedInformation: true,
    featured: true,
    shelfPosition: {
      row: 0,
      col: 1,
      centerX: 1040,
      floorY: 443,
      imageWidth: 1842,
      imageHeight: 854,
      alpha: { x: 20, y: 135, width: 1746, height: 602 },
    },
  },
  {
    id: "jay-bhadra-constructions",
    slug: "jay-bhadra-construction",
    title: "Jay Bhadra Constructions",
    projectName: "Jay Bhadra Constructions",
    category: "Website",
    sectorCategory: "Construction",
    platforms: ["Website"],
    description: "Website for Jay Bhadra Constructions.",
    projectOverview:
      "Jay Bhadra Constructions is a construction-sector website featured in Someshwar Holkar's portfolio.",
    image: "/images/my-work/objects/jay-bhadra-constructions.webp",
    existingShelfImage: "/images/my-work/objects/jay-bhadra-constructions.webp",
    sourceImage: "/images/my-work/objects/jay-bhadra-constructions.png",
    url: "https://jaybhadraconstruction.vercel.app",
    officialWebsiteUrl: "https://jaybhadraconstruction.vercel.app",
    seoTitle: "Jay Bhadra Constructions Website | Case Study by Someshwar Holkar",
    seoDescription:
      "Portfolio overview for the Jay Bhadra Constructions website by Software Developer Someshwar Holkar.",
    targetQueries: [
      "Jay Bhadra Construction website",
      "Construction website developer",
    ],
    relatedServices: ["Website Development"],
    publicationStatus: "published",
    verifiedInformation: true,
    featured: true,
    shelfPosition: {
      row: 0,
      col: 2,
      centerX: 1415,
      floorY: 443,
      imageWidth: 1752,
      imageHeight: 897,
      alpha: { x: 7, y: 117, width: 1704, height: 702 },
    },
  },
  {
    id: "ss-infrastructure",
    slug: "ss-infrastructure",
    title: "SS Infrastructure",
    projectName: "SS Infrastructure",
    category: "Mobile App",
    sectorCategory: "Infrastructure",
    platforms: ["Mobile Application"],
    description: "Mobile application for SS Infrastructure.",
    projectOverview:
      "SS Infrastructure is an infrastructure-sector mobile application published on Google Play.",
    image: "/images/my-work/objects/ss-infrastructure.webp",
    existingShelfImage: "/images/my-work/objects/ss-infrastructure.webp",
    sourceImage: "/images/my-work/objects/ss-infrastructure.png",
    url: "https://play.google.com/store/apps/details?id=com.ssinfrastructure.app",
    playStoreUrl:
      "https://play.google.com/store/apps/details?id=com.ssinfrastructure.app",
    seoTitle: "SS Infrastructure Mobile App | Case Study by Someshwar Holkar",
    seoDescription:
      "Portfolio overview for the SS Infrastructure mobile application published on Google Play.",
    targetQueries: [
      "SS Infrastructure app",
      "SS Infrastructure app developer",
      "Infrastructure mobile app development",
    ],
    relatedServices: ["Mobile Application Development"],
    publicationStatus: "published",
    verifiedInformation: true,
    featured: true,
    shelfPosition: {
      row: 1,
      col: 0,
      centerX: 667,
      floorY: 703,
      imageWidth: 1673,
      imageHeight: 940,
      alpha: { x: 113, y: 93, width: 1409, height: 749 },
    },
  },
  {
    id: "rent-management",
    slug: "rent-management",
    title: "Rent Management",
    projectName: "Rent Management",
    category: "Full Stack Project",
    sectorCategory: "Property Management Software",
    platforms: ["Web Application"],
    description: "Full stack Rent Management project.",
    projectOverview:
      "Rent Management is a full-stack property management software project available on GitHub.",
    image: "/images/my-work/objects/rent-management.webp",
    existingShelfImage: "/images/my-work/objects/rent-management.webp",
    sourceImage: "/images/my-work/objects/rent-management.png",
    url: "https://github.com/holkar-somesh01/Rent-Management",
    githubUrl: "https://github.com/holkar-somesh01/Rent-Management",
    seoTitle: "Rent Management Software | Project by Someshwar Holkar",
    seoDescription:
      "Portfolio overview for the full-stack Rent Management property management software project on GitHub.",
    targetQueries: [
      "Rent management software developer",
      "Property management application development",
    ],
    relatedServices: ["Website Development"],
    publicationStatus: "published",
    verifiedInformation: true,
    featured: true,
    shelfPosition: {
      row: 1,
      col: 1,
      centerX: 1040,
      floorY: 703,
      imageWidth: 1672,
      imageHeight: 941,
      alpha: { x: 112, y: 134, width: 1426, height: 717 },
    },
  },
  {
    id: "ott-platform",
    slug: "ott-platform",
    title: "OTT Platform",
    projectName: "OTT Platform",
    category: "Full Stack Project",
    sectorCategory: "Video Streaming Software",
    platforms: ["Web Application"],
    description: "Full stack OTT Platform project.",
    projectOverview:
      "OTT Platform is a full-stack video streaming software project available on GitHub.",
    image: "/images/my-work/objects/ott-platform.webp",
    existingShelfImage: "/images/my-work/objects/ott-platform.webp",
    sourceImage: "/images/my-work/objects/ott-platform.png",
    url: "https://github.com/holkar-somesh01/OTT-Platform",
    githubUrl: "https://github.com/holkar-somesh01/OTT-Platform",
    seoTitle: "OTT Platform Software | Project by Someshwar Holkar",
    seoDescription:
      "Portfolio overview for the full-stack OTT Platform video streaming software project on GitHub.",
    targetQueries: [
      "OTT platform developer",
      "Video streaming application development",
    ],
    relatedServices: ["Website Development", "TV Application Development"],
    publicationStatus: "published",
    verifiedInformation: true,
    featured: true,
    shelfPosition: {
      row: 1,
      col: 2,
      centerX: 1415,
      floorY: 703,
      imageWidth: 1672,
      imageHeight: 941,
      alpha: { x: 254, y: 131, width: 1165, height: 703 },
    },
  },
];

export function getFeaturedProjects(): readonly PortfolioProject[] {
  return portfolioProjects
    .filter((project) => project.featured)
    .slice(0, MAX_FEATURED_PROJECTS);
}

export function getPublishedProjects(): readonly PortfolioProject[] {
  return portfolioProjects.filter(
    (project) => project.publicationStatus === "published"
  );
}

export function getProjectBySlug(slug: string): PortfolioProject | undefined {
  return getPublishedProjects().find((project) => project.slug === slug);
}

/**
 * Computes normalized stage percentage coordinates so the VISIBLE alpha bounds
 * of each transparent object sit centered horizontally at `centerX` and flush
 * on the wooden shelf baseline `floorY` inside the 1672x941 scene container.
 */
export function getProjectExhibitGeometry(
  position: ShelfPosition
): ExhibitGeometry {
  const { alpha, centerX, floorY, imageWidth, imageHeight } = position;
  const scale = Math.min(
    SHELF_STAGE.maxVisibleObjectWidth / alpha.width,
    SHELF_STAGE.maxVisibleObjectHeight / alpha.height
  );

  const visibleWidth = alpha.width * scale;
  const visibleHeight = alpha.height * scale;

  const boxLeftPct = ((centerX - visibleWidth / 2) / SHELF_STAGE.width) * 100;
  const boxTopPct = ((floorY - visibleHeight) / SHELF_STAGE.height) * 100;
  const boxWidthPct = (visibleWidth / SHELF_STAGE.width) * 100;
  const boxHeightPct = (visibleHeight / SHELF_STAGE.height) * 100;

  return {
    boxLeftPct,
    boxTopPct,
    boxWidthPct,
    boxHeightPct,
    imgLeftPct: -(alpha.x / alpha.width) * 100,
    imgTopPct: -(alpha.y / alpha.height) * 100,
    imgWidthPct: (imageWidth / alpha.width) * 100,
    imgHeightPct: (imageHeight / alpha.height) * 100,
  };
}
