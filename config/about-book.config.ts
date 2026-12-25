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
      label: "Introduction",
      pagesLabel: "Pages 01–02",
      spreadIndex: 0,
      mobilePageIndex: 0,
      colorHex: "#4f46e5",
    },
    {
      id: "mindset",
      label: "Mindset",
      pagesLabel: "Pages 03–04",
      spreadIndex: 1,
      mobilePageIndex: 2,
      colorHex: "#3b5978",
    },
    {
      id: "values",
      label: "Values",
      pagesLabel: "Pages 05–06",
      spreadIndex: 2,
      mobilePageIndex: 4,
      colorHex: "#8c6d46",
    },
  ],
  spreads: [
    {
      id: "spread-1",
      chapterLabel: "Introduction",
      leftPage: {
        title: "Who I Am",
        paragraphs: [
          "I'm Someshwar Holkar, a Full Stack and Mobile App Developer focused on building reliable digital solutions for businesses and startups.",
          "I enjoy turning practical ideas into useful software that solves real-world problems.",
        ],
        pageNumber: "01",
      },
      rightPage: {
        title: "My Developer Journey",
        paragraphs: [
          "My journey in software development is driven by curiosity, continuous learning, and building practical solutions.",
          "Working across web applications, mobile applications, and backend systems has shaped how I approach software development.",
        ],
        pageNumber: "02",
      },
    },
    {
      id: "spread-2",
      chapterLabel: "Mindset",
      leftPage: {
        title: "How I Think",
        paragraphs: [
          "I believe successful software begins with understanding the problem.",
          "Before writing code, I focus on business requirements, user expectations, and the simplest effective solution.",
        ],
        pageNumber: "03",
      },
      rightPage: {
        title: "Beyond the Code",
        paragraphs: [
          "Development is not just about writing code.",
          "It is about understanding people, improving business processes, and creating digital products that deliver meaningful value.",
        ],
        pageNumber: "04",
      },
    },
    {
      id: "spread-3",
      chapterLabel: "Values",
      leftPage: {
        title: "How I Work",
        paragraphs: [
          "I focus on clear communication, thoughtful planning, maintainable architecture, testing, and reliable implementation.",
          "My approach is to collaborate closely and keep development aligned with project goals.",
        ],
        pageNumber: "05",
      },
      rightPage: {
        title: "What I Believe In",
        bullets: [
          "Clear communication.",
          "Practical solutions.",
          "Clean and maintainable software.",
          "Continuous improvement.",
          "Long-term reliability.",
        ],
        closingStatement: "Good software starts with understanding people.",
        signature: {
          name: "Someshwar Holkar",
          role: "Software Developer & Freelancer",
        },
        pageNumber: "06",
      },
    },
  ],
};
