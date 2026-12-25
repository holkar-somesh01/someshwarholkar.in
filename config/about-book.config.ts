export interface BookPageData {
  readonly title: string;
  readonly paragraphs?: readonly string[];
  readonly bullets?: readonly string[];
  readonly closingStatement?: string;
  readonly signature?: {
    readonly name: string;
    readonly role: string;
  };
  readonly pageNumber: string;
}

export interface BookSpreadData {
  readonly id: string;
  readonly chapterLabel: string;
  readonly leftPage: BookPageData;
  readonly rightPage: BookPageData;
}

export interface BookBookmarkData {
  readonly id: string;
  readonly label: string;
  readonly pagesLabel: string;
  readonly spreadIndex: number;
  readonly mobilePageIndex: number;
  readonly colorHex: string;
}

export interface AboutSectionConfig {
  readonly id: string;
  readonly identifier: string;
  readonly headingLine1: string;
  readonly headingPrefix: string;
  readonly headingAccent: string;
  readonly scrollInstruction: string;
  readonly reducedMotionInstruction: string;
  readonly bookmarks: readonly BookBookmarkData[];
  readonly spreads: readonly BookSpreadData[];
}

export const aboutBookConfig: AboutSectionConfig = {
  id: "about",
  identifier: "About Me",
  headingLine1: "Behind",
  headingPrefix: "the ",
  headingAccent: "code.",
  scrollInstruction: "Scroll to turn the page.",
  reducedMotionInstruction: "Use the controls below to browse each chapter.",
  bookmarks: [
    {
      id: "introduction",
      label: "Profile",
      pagesLabel: "Pages 01–02",
      spreadIndex: 0,
      mobilePageIndex: 0,
      colorHex: "#4f46e5",
    },
    {
      id: "mindset",
      label: "Experience",
      pagesLabel: "Pages 03–04",
      spreadIndex: 1,
      mobilePageIndex: 2,
      colorHex: "#3b5978",
    },
    {
      id: "values",
      label: "Approach",
      pagesLabel: "Pages 05–06",
      spreadIndex: 2,
      mobilePageIndex: 4,
      colorHex: "#8c6d46",
    },
  ],
  spreads: [
    {
      id: "spread-1",
      chapterLabel: "Profile",
      leftPage: {
        title: "Who I Am",
        paragraphs: [
          "I'm Someshwar Santosh Holkar, a Software Developer with 1.5 years of development experience.",
          "With a BCS educational background, I build dependable software across platforms for real business needs.",
        ],
        pageNumber: "01",
      },
      rightPage: {
        title: "What I Build",
        bullets: [
          "Web applications",
          "Mobile applications",
          "Desktop applications",
          "TV applications",
        ],
        closingStatement:
          "Multi-platform software built from requirements to delivery.",
        pageNumber: "02",
      },
    },
    {
      id: "spread-2",
      chapterLabel: "Experience",
      leftPage: {
        title: "Professional Journey",
        bullets: [
          "Devanta Tech — Full Stack Developer (August 2025 – December 2025)",
          "Inficom AI Solutions — Software Developer (December 2025 – Present)",
        ],
        pageNumber: "03",
      },
      rightPage: {
        title: "Technical Expertise",
        bullets: [
          "MERN Stack",
          "React.js & React Native",
          "Electron.js",
          "Node.js & Express.js",
          "MongoDB & MySQL",
        ],
        pageNumber: "04",
      },
    },
    {
      id: "spread-3",
      chapterLabel: "Approach",
      leftPage: {
        title: "AI Integration",
        paragraphs: [
          "I have 3 months of practical experience integrating AI capabilities into software workflows.",
          "I am steadily expanding this skill alongside core full-stack and multi-platform engineering.",
        ],
        pageNumber: "05",
      },
      rightPage: {
        title: "Development Philosophy",
        paragraphs: [
          "Good software starts with understanding business requirements and choosing practical solutions.",
          "I prioritize maintainable code, clear communication, and reliable user experiences.",
        ],
        signature: {
          name: "Someshwar Holkar",
          role: "Software Developer",
        },
        pageNumber: "06",
      },
    },
  ],
};
