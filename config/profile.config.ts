export interface EmploymentEntry {
  readonly company: string;
  readonly companyUrl?: string;
  readonly designation: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly isCurrent: boolean;
  readonly responsibilities?: readonly string[];
  readonly achievements?: readonly string[];
  readonly publicContributions?: readonly string[];
  readonly skills?: readonly string[];
}

export interface ProfileConfig {
  readonly fullName: string;
  readonly displayName: string;
  readonly alternateNames: readonly string[];
  readonly title: string;
  readonly subtitle: string;
  readonly totalExperience: string;
  readonly education: string;
  readonly aiIntegrationExperience: string;
  readonly employment: readonly EmploymentEntry[];
  readonly skills: readonly string[];
  readonly services: readonly string[];
  readonly serviceArea: string;
  readonly domain: string;
  readonly websiteUrl: string;
  readonly email: string;
  readonly phone: string;
  readonly social: {
    readonly linkedin: string;
    readonly github: string;
    readonly instagram: string;
    readonly whatsapp: string;
  };
}

/**
 * Single source of truth for Someshwar Holkar's verified personal,
 * professional, employment, and digital identity information.
 * Do not duplicate or fabricate values outside this file.
 */
export const profileConfig: ProfileConfig = {
  fullName: "Someshwar Santosh Holkar",
  displayName: "Someshwar Holkar",
  alternateNames: ["Somesh Holkar", "Soma Patil"],
  title: "Software Developer",
  subtitle: "Software Developer & Multi-Platform Application Developer",
  totalExperience: "1.5 Years",
  education: "BCS",
  aiIntegrationExperience: "3 Months",
  employment: [
    {
      company: "Inficom AI Solutions",
      designation: "Software Developer",
      startDate: "December 2025",
      endDate: "Present",
      isCurrent: true,
    },
    {
      company: "Devanta Tech",
      designation: "Full Stack Developer",
      startDate: "August 2025",
      endDate: "December 2025",
      isCurrent: false,
    },
  ],
  skills: [
    "MERN Stack",
    "React.js",
    "React Native",
    "Electron.js",
    "Node.js",
    "Express.js",
    "MongoDB",
    "MySQL",
  ],
  services: [
    "Website Development",
    "Mobile Application Development",
    "Desktop Application Development",
    "TV Application Development",
  ],
  serviceArea: "Maharashtra, India",
  domain: "www.someshwarholkar.in",
  websiteUrl: "https://www.someshwarholkar.in",
  email: "someshwarsholkar22@gmail.com",
  phone: "+91 8482816761",
  social: {
    linkedin: "https://www.linkedin.com/in/someshwar-holkar-827a4b272",
    github: "https://github.com/holkar-somesh01",
    instagram: "https://www.instagram.com/someshwarholkar.in",
    whatsapp: "https://wa.me/918482816761",
  },
};
