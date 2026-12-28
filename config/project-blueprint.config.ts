import type { ServiceId } from "@/config/services.config";

export type BlueprintNodeKind =
  | "user"
  | "client"
  | "module"
  | "integration"
  | "backend"
  | "data";

export interface BlueprintNode {
  readonly id: string;
  readonly label: string;
  readonly kind: BlueprintNodeKind;
  /** Logical coordinate inside the 640×400 blueprint canvas (percent). */
  readonly x: number;
  readonly y: number;
}

export interface BlueprintConnection {
  readonly from: string;
  readonly to: string;
}

export interface PreviewSectionData {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly items: readonly {
    readonly title: string;
    readonly meta: string;
  }[];
  readonly layout: "hero" | "cards" | "list" | "grid" | "split" | "flow";
}

export interface BlueprintTimingConfig {
  readonly blueprintMs: number;
  readonly wireframeMs: number;
  readonly uiIntroMs: number;
  readonly scrollDurationMs: number;
  readonly endHoldMs: number;
  readonly manualResumeMs: number;
}

export interface ProjectBlueprintConfig {
  readonly id: string;
  readonly name: string;
  readonly serviceCategory: ServiceId;
  readonly shortDescription: string;
  readonly businessRequirements: readonly string[];
  readonly modules: readonly string[];
  readonly userFlow: readonly string[];
  readonly blueprintNodes: readonly BlueprintNode[];
  readonly blueprintConnections: readonly BlueprintConnection[];
  readonly technologies: readonly string[];
  readonly desktopBrand: string;
  readonly mobileAppLabel: string;
  readonly previewSections: readonly PreviewSectionData[];
  readonly phoneSections: readonly PreviewSectionData[];
  readonly timing: BlueprintTimingConfig;
  readonly relatedProjectSlug?: string;
  readonly relatedProjectLabel?: string;
}

const DEFAULT_TIMING: BlueprintTimingConfig = {
  blueprintMs: 5000,
  wireframeMs: 3000,
  uiIntroMs: 500,
  scrollDurationMs: 12000,
  endHoldMs: 3000,
  manualResumeMs: 6000,
};

export const PROJECT_BLUEPRINTS: readonly ProjectBlueprintConfig[] = [
  // =========================================================================
  // WEB DEVELOPMENT (4 Projects)
  // =========================================================================
  {
    id: "business-website",
    name: "Business Website",
    serviceCategory: "web-development",
    shortDescription: "Responsive company website with enquiry flows and SEO.",
    businessRequirements: [
      "Clear brand positioning",
      "Mobile-first pages",
      "Enquiry capture",
    ],
    modules: ["Navigation", "Hero", "About", "Services", "Portfolio", "Contact"],
    userFlow: ["Visitor", "Home", "Services", "Work", "Enquiry"],
    blueprintNodes: [
      { id: "visitor", label: "Visitor", kind: "user", x: 10, y: 34 },
      { id: "home", label: "Hero & Nav", kind: "client", x: 30, y: 24 },
      { id: "services", label: "Services", kind: "module", x: 52, y: 24 },
      { id: "work", label: "Portfolio", kind: "module", x: 74, y: 24 },
      { id: "about", label: "About", kind: "module", x: 42, y: 58 },
      { id: "contact", label: "Enquiry Form", kind: "integration", x: 64, y: 58 },
      { id: "seo", label: "SEO & Speed", kind: "backend", x: 86, y: 58 },
    ],
    blueprintConnections: [
      { from: "visitor", to: "home" },
      { from: "home", to: "services" },
      { from: "services", to: "work" },
      { from: "home", to: "about" },
      { from: "about", to: "contact" },
      { from: "work", to: "contact" },
      { from: "contact", to: "seo" },
    ],
    technologies: ["Next.js", "React.js", "TypeScript", "Tailwind CSS"],
    desktopBrand: "VertexCorp.",
    mobileAppLabel: "VertexCorp Mobile",
    relatedProjectSlug: "jay-bhadra-construction",
    relatedProjectLabel: "Jay Bhadra Constructions",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "hero",
        eyebrow: "Business Website",
        title: "Build a Credible Online Presence",
        subtitle:
          "Modern company website crafted for speed, clarity, and mobile visitors.",
        layout: "hero",
        items: [
          { title: "Explore Services", meta: "Primary CTA" },
          { title: "Request Quote", meta: "Enquiry" },
        ],
      },
      {
        id: "services",
        eyebrow: "Services",
        title: "Clear Offerings for Clients",
        subtitle: "Structured service summaries that guide visitors to enquire.",
        layout: "cards",
        items: [
          { title: "Consulting", meta: "Strategy" },
          { title: "Implementation", meta: "Delivery" },
          { title: "Support", meta: "Ongoing" },
        ],
      },
      {
        id: "portfolio",
        eyebrow: "Portfolio",
        title: "Showcase Work Clearly",
        subtitle: "Organized case studies built for fast scanning.",
        layout: "grid",
        items: [
          { title: "Project Overview", meta: "Case Study" },
          { title: "Capabilities", meta: "Scope" },
        ],
      },
      {
        id: "contact",
        eyebrow: "Contact",
        title: "Direct Enquiry Flow",
        subtitle: "Simple contact form and direct channels for quick responses.",
        layout: "split",
        items: [
          { title: "Name & Email", meta: "Validated" },
          { title: "Project Summary", meta: "Submitted" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "hero",
        eyebrow: "Home",
        title: "VertexCorp.",
        subtitle: "Mobile-first business site.",
        layout: "hero",
        items: [{ title: "Get Started", meta: "CTA" }],
      },
      {
        id: "services",
        eyebrow: "Services",
        title: "Our Offerings",
        subtitle: "Structured mobile cards.",
        layout: "list",
        items: [
          { title: "Consulting", meta: "Advisory" },
          { title: "Delivery", meta: "Execution" },
          { title: "Support", meta: "Care" },
        ],
      },
      {
        id: "portfolio",
        eyebrow: "Work",
        title: "Featured Work",
        subtitle: "Touch-friendly previews.",
        layout: "cards",
        items: [
          { title: "Project A", meta: "Web" },
          { title: "Project B", meta: "Portal" },
        ],
      },
      {
        id: "contact",
        eyebrow: "Contact",
        title: "Send Enquiry",
        subtitle: "Quick mobile contact.",
        layout: "list",
        items: [
          { title: "Email / Call", meta: "Direct" },
          { title: "Enquiry Form", meta: "Ready" },
        ],
      },
    ],
  },
  {
    id: "ecommerce-web",
    name: "E-commerce",
    serviceCategory: "web-development",
    shortDescription: "Online storefront with catalogue, cart, checkout & admin.",
    businessRequirements: [
      "Product discovery",
      "Cart & checkout",
      "Order management",
    ],
    modules: [
      "Product Catalogue",
      "Shopping Cart",
      "Checkout",
      "Payments",
      "Orders",
      "Admin Panel",
    ],
    userFlow: ["Customer", "Catalogue", "Cart", "Checkout", "Payment", "Orders"],
    blueprintNodes: [
      { id: "customer", label: "Customer", kind: "user", x: 9, y: 24 },
      { id: "store", label: "Storefront", kind: "client", x: 28, y: 24 },
      { id: "catalog", label: "Catalogue", kind: "module", x: 48, y: 24 },
      { id: "cart", label: "Cart", kind: "module", x: 68, y: 24 },
      { id: "checkout", label: "Checkout", kind: "module", x: 88, y: 24 },
      { id: "payment", label: "Payment API", kind: "integration", x: 76, y: 58 },
      { id: "orders", label: "Order Mgmt", kind: "backend", x: 52, y: 58 },
      { id: "admin", label: "Admin Panel", kind: "client", x: 28, y: 58 },
      { id: "db", label: "Database", kind: "data", x: 52, y: 84 },
    ],
    blueprintConnections: [
      { from: "customer", to: "store" },
      { from: "store", to: "catalog" },
      { from: "catalog", to: "cart" },
      { from: "cart", to: "checkout" },
      { from: "checkout", to: "payment" },
      { from: "payment", to: "orders" },
      { from: "admin", to: "orders" },
      { from: "orders", to: "db" },
    ],
    technologies: ["Next.js", "Node.js", "MongoDB", "Payment Gateway"],
    desktopBrand: "MarketFlow.",
    mobileAppLabel: "MarketFlow Shop",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "home",
        eyebrow: "E-Commerce Storefront",
        title: "Shop Curated Collections",
        subtitle: "Fast storefront with category filters and responsive checkout.",
        layout: "hero",
        items: [
          { title: "Browse Catalogue", meta: "Store" },
          { title: "View Cart", meta: "02 Items" },
        ],
      },
      {
        id: "catalogue",
        eyebrow: "Product Listing",
        title: "Organized Categories",
        subtitle: "Search, filter, and compare products effortlessly.",
        layout: "cards",
        items: [
          { title: "Workspace Desk", meta: "Furniture" },
          { title: "Studio Lamp", meta: "Lighting" },
          { title: "Leather Folio", meta: "Accessories" },
        ],
      },
      {
        id: "cart",
        eyebrow: "Shopping Cart",
        title: "Review Selected Items",
        subtitle: "Update quantities, apply notes, and proceed smoothly.",
        layout: "list",
        items: [
          { title: "Studio Lamp × 1", meta: "In Stock" },
          { title: "Leather Folio × 1", meta: "In Stock" },
        ],
      },
      {
        id: "checkout",
        eyebrow: "Checkout Preview",
        title: "Payment & Order Confirmation",
        subtitle: "Secure gateway integration synced with order management.",
        layout: "split",
        items: [
          { title: "Shipping Details", meta: "Step 1" },
          { title: "Payment Gateway", meta: "Step 2" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "home",
        eyebrow: "Store",
        title: "MarketFlow.",
        subtitle: "Browse on mobile.",
        layout: "hero",
        items: [{ title: "Shop Now", meta: "CTA" }],
      },
      {
        id: "catalogue",
        eyebrow: "Products",
        title: "Featured Items",
        subtitle: "Quick add to cart.",
        layout: "cards",
        items: [
          { title: "Studio Lamp", meta: "Lighting" },
          { title: "Leather Folio", meta: "Office" },
        ],
      },
      {
        id: "cart",
        eyebrow: "Cart",
        title: "Your Basket",
        subtitle: "2 demo items ready.",
        layout: "list",
        items: [
          { title: "Studio Lamp", meta: "Qty 1" },
          { title: "Leather Folio", meta: "Qty 1" },
        ],
      },
      {
        id: "checkout",
        eyebrow: "Checkout",
        title: "Pay Securely",
        subtitle: "Order synced live.",
        layout: "list",
        items: [
          { title: "Address", meta: "Confirmed" },
          { title: "Payment", meta: "Gateway" },
        ],
      },
    ],
  },
  {
    id: "educational-web",
    name: "Educational Website",
    serviceCategory: "web-development",
    shortDescription: "Course catalogue, subject browsing & student portal.",
    businessRequirements: [
      "Structured courses",
      "Content browsing",
      "Student dashboard",
    ],
    modules: ["Courses", "Subjects", "Lessons", "Student Dashboard"],
    userFlow: ["Student", "Courses", "Subjects", "Lessons", "Progress"],
    blueprintNodes: [
      { id: "student", label: "Student", kind: "user", x: 10, y: 30 },
      { id: "courses", label: "Courses", kind: "client", x: 32, y: 26 },
      { id: "subjects", label: "Subjects", kind: "module", x: 54, y: 26 },
      { id: "content", label: "Lesson Player", kind: "module", x: 78, y: 26 },
      { id: "dashboard", label: "Dashboard", kind: "client", x: 42, y: 64 },
      { id: "cms", label: "Admin CMS", kind: "backend", x: 66, y: 64 },
      { id: "db", label: "Database", kind: "data", x: 86, y: 64 },
    ],
    blueprintConnections: [
      { from: "student", to: "courses" },
      { from: "courses", to: "subjects" },
      { from: "subjects", to: "content" },
      { from: "student", to: "dashboard" },
      { from: "cms", to: "content" },
      { from: "cms", to: "db" },
    ],
    technologies: ["Next.js", "React.js", "Node.js", "MySQL"],
    desktopBrand: "LearnPath.",
    mobileAppLabel: "LearnPath Portal",
    relatedProjectSlug: "jai-babaji-gurukul",
    relatedProjectLabel: "Jai Babaji Gurukul",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "courses",
        eyebrow: "Course Listing",
        title: "Structured Learning Paths",
        subtitle: "Clear subject organization for students and educators.",
        layout: "cards",
        items: [
          { title: "Foundation Track", meta: "Beginner" },
          { title: "Core Subjects", meta: "Guided" },
          { title: "Exam Revision", meta: "Practice" },
        ],
      },
      {
        id: "subjects",
        eyebrow: "Subject Selection",
        title: "Browse by Topic",
        subtitle: "Quick navigation between chapters, notes, and lessons.",
        layout: "grid",
        items: [
          { title: "Module 01", meta: "Notes & PDF" },
          { title: "Module 02", meta: "Video Lessons" },
        ],
      },
      {
        id: "dashboard",
        eyebrow: "Student Dashboard",
        title: "Track Your Study Flow",
        subtitle: "Saved lessons, upcoming schedules, and bookmarks.",
        layout: "list",
        items: [
          { title: "Recently Viewed", meta: "Resume" },
          { title: "Saved Notes", meta: "Library" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "courses",
        eyebrow: "Courses",
        title: "Learn Anywhere",
        subtitle: "Structured subjects.",
        layout: "cards",
        items: [
          { title: "Foundation", meta: "Start" },
          { title: "Core Track", meta: "Modules" },
        ],
      },
      {
        id: "subjects",
        eyebrow: "Subjects",
        title: "Browse Chapters",
        subtitle: "Notes & lectures.",
        layout: "list",
        items: [
          { title: "Chapter 01", meta: "Lesson" },
          { title: "Chapter 02", meta: "Notes" },
        ],
      },
      {
        id: "dashboard",
        eyebrow: "Dashboard",
        title: "My Progress",
        subtitle: "Bookmarks & resume.",
        layout: "list",
        items: [{ title: "Saved Lessons", meta: "Synced" }],
      },
    ],
  },
  {
    id: "web-saas",
    name: "Web SaaS Platform",
    serviceCategory: "web-development",
    shortDescription: "Multi-tenant web app with workspaces, roles & APIs.",
    businessRequirements: [
      "User accounts",
      "Role permissions",
      "Workspace billing hooks",
    ],
    modules: ["Auth", "Workspaces", "API Layer", "Analytics", "Settings"],
    userFlow: ["User", "Auth", "Workspace", "Core Tools", "API", "DB"],
    blueprintNodes: [
      { id: "user", label: "Team User", kind: "user", x: 10, y: 28 },
      { id: "auth", label: "Auth & Roles", kind: "integration", x: 32, y: 28 },
      { id: "workspace", label: "Workspace UI", kind: "client", x: 56, y: 28 },
      { id: "api", label: "REST API", kind: "backend", x: 80, y: 28 },
      { id: "billing", label: "Plans Hook", kind: "module", x: 44, y: 64 },
      { id: "reports", label: "Reports", kind: "module", x: 66, y: 64 },
      { id: "db", label: "Multi-tenant DB", kind: "data", x: 84, y: 64 },
    ],
    blueprintConnections: [
      { from: "user", to: "auth" },
      { from: "auth", to: "workspace" },
      { from: "workspace", to: "api" },
      { from: "workspace", to: "billing" },
      { from: "workspace", to: "reports" },
      { from: "api", to: "db" },
    ],
    technologies: ["Next.js", "TypeScript", "Node.js", "MongoDB"],
    desktopBrand: "CloudDesk.",
    mobileAppLabel: "CloudDesk Companion",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "workspace",
        eyebrow: "SaaS Workspace",
        title: "One Hub for Every Team",
        subtitle: "Role-based access, clean navigation, and reliable API hooks.",
        layout: "hero",
        items: [
          { title: "Team Workspaces", meta: "RBAC" },
          { title: "API Ready", meta: "REST" },
        ],
      },
      {
        id: "modules",
        eyebrow: "Core Modules",
        title: "Modular Platform Design",
        subtitle: "Scale features without rebuilding your core architecture.",
        layout: "cards",
        items: [
          { title: "Member Roles", meta: "Access" },
          { title: "Audit Trail", meta: "Logs" },
          { title: "Webhooks", meta: "Events" },
        ],
      },
      {
        id: "reports",
        eyebrow: "Reports",
        title: "Operational Visibility",
        subtitle: "Clear snapshots for team leads and administrators.",
        layout: "split",
        items: [
          { title: "Workspace Health", meta: "Demo" },
          { title: "Usage Exports", meta: "CSV" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "workspace",
        eyebrow: "Workspace",
        title: "CloudDesk.",
        subtitle: "Monitor on the go.",
        layout: "hero",
        items: [{ title: "Open Hub", meta: "Active" }],
      },
      {
        id: "modules",
        eyebrow: "Modules",
        title: "Quick Actions",
        subtitle: "Roles & alerts.",
        layout: "list",
        items: [
          { title: "Team Access", meta: "Roles" },
          { title: "Event Logs", meta: "Synced" },
        ],
      },
      {
        id: "reports",
        eyebrow: "Reports",
        title: "Snapshots",
        subtitle: "Summary view.",
        layout: "list",
        items: [{ title: "Daily Digest", meta: "Demo" }],
      },
    ],
  },

  // =========================================================================
  // MOBILE APP DEVELOPMENT (4 Projects)
  // =========================================================================
  {
    id: "educational-app",
    name: "Educational Mobile App",
    serviceCategory: "mobile-app-development",
    shortDescription: "Android & iOS learning app with lessons & notifications.",
    businessRequirements: [
      "Student login",
      "Course modules",
      "Push notifications",
    ],
    modules: ["Login", "Home", "Courses", "Notifications", "Profile"],
    userFlow: ["Student", "Auth", "Courses", "Lessons", "Backend", "DB"],
    blueprintNodes: [
      { id: "student", label: "Student", kind: "user", x: 10, y: 30 },
      { id: "app", label: "Mobile App", kind: "client", x: 32, y: 30 },
      { id: "auth", label: "Auth", kind: "integration", x: 54, y: 20 },
      { id: "lessons", label: "Lessons", kind: "module", x: 54, y: 46 },
      { id: "push", label: "Notifications", kind: "integration", x: 78, y: 20 },
      { id: "api", label: "REST API", kind: "backend", x: 78, y: 46 },
      { id: "db", label: "Database", kind: "data", x: 78, y: 76 },
    ],
    blueprintConnections: [
      { from: "student", to: "app" },
      { from: "app", to: "auth" },
      { from: "app", to: "lessons" },
      { from: "auth", to: "api" },
      { from: "lessons", to: "api" },
      { from: "api", to: "push" },
      { from: "api", to: "db" },
    ],
    technologies: ["React Native", "Expo", "TypeScript", "REST APIs"],
    desktopBrand: "EduMobile Console",
    mobileAppLabel: "EduMobile",
    relatedProjectSlug: "ayurdnyanam",
    relatedProjectLabel: "Ayurdnyanam",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "overview",
        eyebrow: "App Console",
        title: "Manage Courses & Learners",
        subtitle: "Publish updated modules and announcements directly to mobile.",
        layout: "cards",
        items: [
          { title: "Course Builder", meta: "Admin" },
          { title: "Push Alerts", meta: "Alerts" },
          { title: "Student Access", meta: "Auth" },
        ],
      },
      {
        id: "modules",
        eyebrow: "Content Sync",
        title: "Organized Lesson Library",
        subtitle: "Real-time sync between dashboard and mobile devices.",
        layout: "list",
        items: [
          { title: "Unit 01 — Fundamentals", meta: "Published" },
          { title: "Unit 02 — Guided Practice", meta: "Published" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "overview",
        eyebrow: "Sign In",
        title: "Welcome Back",
        subtitle: "Access your enrolled courses.",
        layout: "hero",
        items: [{ title: "Continue Learning", meta: "Login" }],
      },
      {
        id: "modules",
        eyebrow: "Home",
        title: "Your Courses",
        subtitle: "Resume where you left off.",
        layout: "list",
        items: [
          { title: "Unit 01", meta: "Notes" },
          { title: "Unit 02", meta: "Video" },
        ],
      },
    ],
  },
  {
    id: "ecommerce-app",
    name: "E-commerce Mobile App",
    serviceCategory: "mobile-app-development",
    shortDescription: "Cross-platform shopping app with cart & payments.",
    businessRequirements: [
      "Product browsing",
      "Cart & payments",
      "Order tracking",
    ],
    modules: ["Login", "Catalogue", "Cart", "Payment", "Orders"],
    userFlow: ["Shopper", "App", "Catalogue", "Cart", "Payment", "Orders"],
    blueprintNodes: [
      { id: "shopper", label: "Shopper", kind: "user", x: 10, y: 28 },
      { id: "app", label: "Mobile App", kind: "client", x: 30, y: 28 },
      { id: "items", label: "Catalogue", kind: "module", x: 52, y: 20 },
      { id: "cart", label: "Cart", kind: "module", x: 52, y: 48 },
      { id: "pay", label: "Payment SDK", kind: "integration", x: 76, y: 48 },
      { id: "api", label: "Order API", kind: "backend", x: 76, y: 20 },
      { id: "db", label: "Database", kind: "data", x: 76, y: 76 },
    ],
    blueprintConnections: [
      { from: "shopper", to: "app" },
      { from: "app", to: "items" },
      { from: "app", to: "cart" },
      { from: "cart", to: "pay" },
      { from: "items", to: "api" },
      { from: "pay", to: "api" },
      { from: "api", to: "db" },
    ],
    technologies: ["React Native", "Expo", "Payment Gateway", "REST APIs"],
    desktopBrand: "ShopConsole",
    mobileAppLabel: "QuickShop",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "catalogue",
        eyebrow: "Inventory Console",
        title: "Products & Stock Sync",
        subtitle: "Manage pricing, variants, and availability in one panel.",
        layout: "cards",
        items: [
          { title: "Categories", meta: "Organized" },
          { title: "Orders", meta: "Live Queue" },
          { title: "Alerts", meta: "Status" },
        ],
      },
      {
        id: "orders",
        eyebrow: "Order Dispatch",
        title: "End-to-End Order Flow",
        subtitle: "Track confirmations from checkout to delivery.",
        layout: "list",
        items: [
          { title: "Order #1042", meta: "Processing" },
          { title: "Order #1043", meta: "Dispatched" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "catalogue",
        eyebrow: "Shop",
        title: "QuickShop",
        subtitle: "Tap to browse items.",
        layout: "cards",
        items: [
          { title: "Daily Picks", meta: "New" },
          { title: "Categories", meta: "Browse" },
        ],
      },
      {
        id: "orders",
        eyebrow: "Orders",
        title: "Track Orders",
        subtitle: "Instant updates.",
        layout: "list",
        items: [{ title: "Order #1042", meta: "On the way" }],
      },
    ],
  },
  {
    id: "ott-app",
    name: "OTT Mobile App",
    serviceCategory: "mobile-app-development",
    shortDescription: "Media streaming app with watchlists & profiles.",
    businessRequirements: [
      "Categorized media",
      "Watchlist sync",
      "User profiles",
    ],
    modules: ["Login", "Home Rail", "Player", "Watchlist", "Profile"],
    userFlow: ["Viewer", "Home", "Category", "Player", "Media API"],
    blueprintNodes: [
      { id: "viewer", label: "Viewer", kind: "user", x: 10, y: 30 },
      { id: "app", label: "Mobile / TV App", kind: "client", x: 32, y: 30 },
      { id: "catalog", label: "Media Feed", kind: "module", x: 56, y: 20 },
      { id: "player", label: "Video Player", kind: "module", x: 56, y: 50 },
      { id: "api", label: "Streaming API", kind: "backend", x: 82, y: 35 },
      { id: "db", label: "Library DB", kind: "data", x: 82, y: 72 },
    ],
    blueprintConnections: [
      { from: "viewer", to: "app" },
      { from: "app", to: "catalog" },
      { from: "app", to: "player" },
      { from: "catalog", to: "api" },
      { from: "player", to: "api" },
      { from: "api", to: "db" },
    ],
    technologies: ["React Native", "Node.js", "REST APIs", "MongoDB"],
    desktopBrand: "StreamDesk",
    mobileAppLabel: "StreamApp",
    relatedProjectSlug: "ott-platform",
    relatedProjectLabel: "OTT Platform",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "home",
        eyebrow: "Media Management",
        title: "Curate Streaming Rails",
        subtitle: "Organize featured rows, episodes, and thumbnails.",
        layout: "grid",
        items: [
          { title: "Featured Rail", meta: "Home" },
          { title: "Series Library", meta: "Episodes" },
        ],
      },
      {
        id: "watchlist",
        eyebrow: "Viewer Experience",
        title: "Synced Profiles & Watchlists",
        subtitle: "Continue watching across mobile and TV screens.",
        layout: "list",
        items: [
          { title: "Continue Watching", meta: "Synced" },
          { title: "My Watchlist", meta: "Saved" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "home",
        eyebrow: "Stream",
        title: "Featured Now",
        subtitle: "Browse categories.",
        layout: "hero",
        items: [{ title: "Watch Preview", meta: "Play" }],
      },
      {
        id: "watchlist",
        eyebrow: "Profile",
        title: "My Watchlist",
        subtitle: "Saved titles.",
        layout: "list",
        items: [
          { title: "Series A", meta: "Saved" },
          { title: "Movie B", meta: "Resume" },
        ],
      },
    ],
  },
  {
    id: "business-app",
    name: "Business Mobile App",
    serviceCategory: "mobile-app-development",
    shortDescription: "Field operations & team companion app.",
    businessRequirements: [
      "Staff login",
      "Task updates",
      "Real-time alerts",
    ],
    modules: ["Login", "Dashboard", "Tasks", "Alerts", "Profile"],
    userFlow: ["Staff", "App", "Tasks", "Sync API", "Admin Panel"],
    blueprintNodes: [
      { id: "staff", label: "Field Staff", kind: "user", x: 10, y: 30 },
      { id: "app", label: "Mobile App", kind: "client", x: 32, y: 30 },
      { id: "tasks", label: "Task Updates", kind: "module", x: 56, y: 22 },
      { id: "alerts", label: "Alerts", kind: "integration", x: 56, y: 52 },
      { id: "api", label: "Backend API", kind: "backend", x: 80, y: 36 },
      { id: "db", label: "Records DB", kind: "data", x: 80, y: 74 },
    ],
    blueprintConnections: [
      { from: "staff", to: "app" },
      { from: "app", to: "tasks" },
      { from: "app", to: "alerts" },
      { from: "tasks", to: "api" },
      { from: "alerts", to: "api" },
      { from: "api", to: "db" },
    ],
    technologies: ["React Native", "Expo", "TypeScript", "REST APIs"],
    desktopBrand: "FieldOps Console",
    mobileAppLabel: "FieldOps",
    relatedProjectSlug: "ss-infrastructure",
    relatedProjectLabel: "SS Infrastructure",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "tasks",
        eyebrow: "Operations Console",
        title: "Assign & Track Field Work",
        subtitle: "Monitor task completion and team updates in real time.",
        layout: "list",
        items: [
          { title: "Site Inspection", meta: "Assigned" },
          { title: "Client Handover", meta: "Completed" },
        ],
      },
      {
        id: "alerts",
        eyebrow: "Alerts & Logs",
        title: "Instant Status Visibility",
        subtitle: "Keep management informed without endless calls.",
        layout: "cards",
        items: [
          { title: "Daily Logs", meta: "Synced" },
          { title: "Notifications", meta: "Push" },
          { title: "Reports", meta: "Export" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "tasks",
        eyebrow: "Today",
        title: "Field Tasks",
        subtitle: "Tap to update status.",
        layout: "list",
        items: [
          { title: "Site Check", meta: "Open" },
          { title: "Submit Report", meta: "Pending" },
        ],
      },
      {
        id: "alerts",
        eyebrow: "Alerts",
        title: "Notifications",
        subtitle: "Team updates.",
        layout: "list",
        items: [{ title: "Task approved", meta: "Just now" }],
      },
    ],
  },

  // =========================================================================
  // CUSTOM SOFTWARE (5 Projects)
  // =========================================================================
  {
    id: "erp",
    name: "ERP",
    serviceCategory: "custom-software",
    shortDescription: "Unified dashboard for inventory, sales, finance & reports.",
    businessRequirements: [
      "Stock visibility",
      "Sales & purchase logs",
      "Role-based access",
    ],
    modules: ["Dashboard", "Inventory", "Sales & Purchase", "Finance", "Reports"],
    userFlow: ["Admin", "ERP Core", "Inventory", "Sales", "Finance", "Reports"],
    blueprintNodes: [
      { id: "admin", label: "Team / Admin", kind: "user", x: 10, y: 34 },
      { id: "erp", label: "ERP Core", kind: "client", x: 30, y: 34 },
      { id: "inv", label: "Inventory", kind: "module", x: 52, y: 18 },
      { id: "sales", label: "Sales & Buy", kind: "module", x: 52, y: 44 },
      { id: "fin", label: "Finance", kind: "module", x: 52, y: 70 },
      { id: "rep", label: "Reports", kind: "backend", x: 78, y: 44 },
      { id: "db", label: "SQL / Mongo", kind: "data", x: 84, y: 74 },
    ],
    blueprintConnections: [
      { from: "admin", to: "erp" },
      { from: "erp", to: "inv" },
      { from: "erp", to: "sales" },
      { from: "erp", to: "fin" },
      { from: "inv", to: "rep" },
      { from: "sales", to: "rep" },
      { from: "fin", to: "db" },
      { from: "rep", to: "db" },
    ],
    technologies: ["React.js", "Node.js", "Express.js", "MySQL"],
    desktopBrand: "CoreERP",
    mobileAppLabel: "CoreERP Lite",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "dashboard",
        eyebrow: "ERP Dashboard",
        title: "Operations in One View",
        subtitle: "Connect inventory, procurement, sales, and finance cleanly.",
        layout: "cards",
        items: [
          { title: "Inventory", meta: "Stock" },
          { title: "Sales & Purchase", meta: "Orders" },
          { title: "Finance", meta: "Ledgers" },
        ],
      },
      {
        id: "inventory",
        eyebrow: "Inventory & Reports",
        title: "Accurate Operational Records",
        subtitle: "Structured tables and export-ready management snapshots.",
        layout: "list",
        items: [
          { title: "Stock Movement Log", meta: "Demo" },
          { title: "Monthly Summary", meta: "Report" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "dashboard",
        eyebrow: "Summary",
        title: "CoreERP",
        subtitle: "Executive snapshot.",
        layout: "cards",
        items: [
          { title: "Stock Alerts", meta: "Active" },
          { title: "Approvals", meta: "Pending" },
        ],
      },
      {
        id: "inventory",
        eyebrow: "Reports",
        title: "Quick View",
        subtitle: "Recent updates.",
        layout: "list",
        items: [{ title: "Dispatch Log", meta: "Synced" }],
      },
    ],
  },
  {
    id: "crm",
    name: "CRM",
    serviceCategory: "custom-software",
    shortDescription: "Lead tracking, sales pipeline, customers & follow-ups.",
    businessRequirements: [
      "Centralized leads",
      "Pipeline stages",
      "Follow-up reminders",
    ],
    modules: ["Dashboard", "Leads", "Pipeline", "Customers", "Follow-ups"],
    userFlow: ["Sales", "Leads", "Pipeline", "Customers", "Follow-ups"],
    blueprintNodes: [
      { id: "sales", label: "Sales Team", kind: "user", x: 10, y: 32 },
      { id: "leads", label: "Leads Inbox", kind: "client", x: 32, y: 24 },
      { id: "pipe", label: "Pipeline", kind: "module", x: 56, y: 24 },
      { id: "cust", label: "Customers", kind: "module", x: 80, y: 24 },
      { id: "follow", label: "Follow-ups", kind: "integration", x: 56, y: 60 },
      { id: "db", label: "CRM Database", kind: "data", x: 80, y: 60 },
    ],
    blueprintConnections: [
      { from: "sales", to: "leads" },
      { from: "leads", to: "pipe" },
      { from: "pipe", to: "cust" },
      { from: "pipe", to: "follow" },
      { from: "cust", to: "db" },
    ],
    technologies: ["React.js", "Node.js", "MongoDB", "REST APIs"],
    desktopBrand: "PipeCRM",
    mobileAppLabel: "PipeCRM Mobile",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "pipeline",
        eyebrow: "CRM Pipeline",
        title: "Track Every Lead Clearly",
        subtitle: "Move enquiries through discovery, proposal, and close.",
        layout: "cards",
        items: [
          { title: "New Enquiries", meta: "Stage 1" },
          { title: "Proposal Sent", meta: "Stage 2" },
          { title: "Won Clients", meta: "Stage 3" },
        ],
      },
      {
        id: "followups",
        eyebrow: "Follow-ups",
        title: "Never Miss a Client Check-in",
        subtitle: "Scheduled reminders and clean interaction history.",
        layout: "list",
        items: [
          { title: "Callback — Account A", meta: "Scheduled" },
          { title: "Demo — Account B", meta: "Today" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "pipeline",
        eyebrow: "Leads",
        title: "Active Pipeline",
        subtitle: "Quick status check.",
        layout: "list",
        items: [
          { title: "Account A", meta: "Proposal" },
          { title: "Account B", meta: "Discovery" },
        ],
      },
      {
        id: "followups",
        eyebrow: "Tasks",
        title: "Follow-ups",
        subtitle: "Due today.",
        layout: "list",
        items: [{ title: "Call Account A", meta: "Reminder" }],
      },
    ],
  },
  {
    id: "desktop-software",
    name: "Desktop Software",
    serviceCategory: "custom-software",
    shortDescription: "Cross-platform desktop apps built with Electron & React.",
    businessRequirements: [
      "Native desktop UI",
      "Local & cloud sync",
      "Role management",
    ],
    modules: ["Desktop Shell", "Core UI", "Local Storage", "Cloud API"],
    userFlow: ["Operator", "Electron App", "Workflows", "API", "Database"],
    blueprintNodes: [
      { id: "op", label: "Operator", kind: "user", x: 10, y: 34 },
      { id: "shell", label: "Electron UI", kind: "client", x: 34, y: 34 },
      { id: "mod", label: "Business Logic", kind: "module", x: 58, y: 24 },
      { id: "local", label: "Local Store", kind: "data", x: 58, y: 60 },
      { id: "api", label: "Sync API", kind: "backend", x: 82, y: 34 },
    ],
    blueprintConnections: [
      { from: "op", to: "shell" },
      { from: "shell", to: "mod" },
      { from: "shell", to: "local" },
      { from: "mod", to: "api" },
    ],
    technologies: ["Electron.js", "React.js", "Node.js", "MySQL"],
    desktopBrand: "DeskSuite",
    mobileAppLabel: "DeskCompanion",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "shell",
        eyebrow: "Desktop App",
        title: "Fast Operational Workstations",
        subtitle: "Dedicated desktop experience for daily business workflows.",
        layout: "hero",
        items: [
          { title: "Keyboard Ready", meta: "Fast" },
          { title: "Cloud Sync", meta: "API" },
        ],
      },
      {
        id: "sync",
        eyebrow: "Local & Cloud",
        title: "Reliable Data Handling",
        subtitle: "Structured records synchronized with your central server.",
        layout: "list",
        items: [
          { title: "Workspace Cache", meta: "Local" },
          { title: "Server Sync", meta: "REST API" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "shell",
        eyebrow: "Companion",
        title: "DeskSuite",
        subtitle: "View status remotely.",
        layout: "hero",
        items: [{ title: "Online", meta: "Synced" }],
      },
      {
        id: "sync",
        eyebrow: "Activity",
        title: "Recent Logs",
        subtitle: "From desktop.",
        layout: "list",
        items: [{ title: "Sync completed", meta: "Demo" }],
      },
    ],
  },
  {
    id: "workflow-automation",
    name: "Workflow Automation",
    serviceCategory: "custom-software",
    shortDescription: "Connect APIs, eliminate repetitive manual tasks & alerts.",
    businessRequirements: [
      "Trigger rules",
      "API connectors",
      "Status logging",
    ],
    modules: ["Triggers", "Rules Engine", "API Connectors", "Logs"],
    userFlow: ["Event", "Rules", "API Action", "Notification", "Log"],
    blueprintNodes: [
      { id: "event", label: "Trigger Event", kind: "user", x: 10, y: 34 },
      { id: "rules", label: "Rules Engine", kind: "module", x: 34, y: 34 },
      { id: "api", label: "API Action", kind: "integration", x: 58, y: 24 },
      { id: "notify", label: "Alerts", kind: "integration", x: 58, y: 58 },
      { id: "log", label: "Audit Log", kind: "data", x: 82, y: 34 },
    ],
    blueprintConnections: [
      { from: "event", to: "rules" },
      { from: "rules", to: "api" },
      { from: "rules", to: "notify" },
      { from: "api", to: "log" },
      { from: "notify", to: "log" },
    ],
    technologies: ["Node.js", "Express.js", "REST APIs", "MongoDB"],
    desktopBrand: "AutoFlow",
    mobileAppLabel: "AutoFlow Alerts",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "flow",
        eyebrow: "Automation Pipeline",
        title: "Reduce Repetitive Manual Steps",
        subtitle: "Connect enquiries, records, and notifications automatically.",
        layout: "flow",
        items: [
          { title: "1. Enquiry Received", meta: "Trigger" },
          { title: "2. Create Record", meta: "Database" },
          { title: "3. Notify Team", meta: "Alert" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "flow",
        eyebrow: "Alerts",
        title: "Automation Log",
        subtitle: "Live run notifications.",
        layout: "list",
        items: [
          { title: "Enquiry routed", meta: "OK" },
          { title: "Report dispatched", meta: "OK" },
        ],
      },
    ],
  },
  {
    id: "ai-integration",
    name: "AI Integration",
    serviceCategory: "custom-software",
    shortDescription: "Embed AI assistants, summaries & smart workflows.",
    businessRequirements: [
      "Prompt workflows",
      "Structured output",
      "Human review",
    ],
    modules: ["AI Assistant", "Context Layer", "Automation", "Results View"],
    userFlow: ["User", "Input", "AI API", "Validation", "Output"],
    blueprintNodes: [
      { id: "user", label: "User Input", kind: "user", x: 10, y: 34 },
      { id: "ui", label: "Assistant UI", kind: "client", x: 32, y: 34 },
      { id: "ctx", label: "Context API", kind: "backend", x: 54, y: 24 },
      { id: "ai", label: "AI API", kind: "integration", x: 78, y: 24 },
      { id: "out", label: "Reviewed Output", kind: "module", x: 66, y: 62 },
    ],
    blueprintConnections: [
      { from: "user", to: "ui" },
      { from: "ui", to: "ctx" },
      { from: "ctx", to: "ai" },
      { from: "ai", to: "out" },
      { from: "out", to: "ui" },
    ],
    technologies: ["Next.js", "Node.js", "AI APIs", "TypeScript"],
    desktopBrand: "AssistAI",
    mobileAppLabel: "AssistAI Mobile",
    timing: DEFAULT_TIMING,
    previewSections: [
      {
        id: "assistant",
        eyebrow: "AI Assistant",
        title: "Smart Business Workflows",
        subtitle: "Summarize notes, draft responses, and structure data safely.",
        layout: "split",
        items: [
          { title: "Input Context", meta: "Enquiry / Doc" },
          { title: "Structured Output", meta: "Ready to Review" },
        ],
      },
      {
        id: "results",
        eyebrow: "Results Preview",
        title: "Human-in-the-Loop Control",
        subtitle: "Review generated outputs before updating your live records.",
        layout: "list",
        items: [
          { title: "Draft Summary", meta: "Generated" },
          { title: "Approve & Save", meta: "Verified" },
        ],
      },
    ],
    phoneSections: [
      {
        id: "assistant",
        eyebrow: "AI",
        title: "Quick Summary",
        subtitle: "Review on mobile.",
        layout: "hero",
        items: [{ title: "Approve Output", meta: "Action" }],
      },
      {
        id: "results",
        eyebrow: "History",
        title: "Saved Runs",
        subtitle: "Reviewed drafts.",
        layout: "list",
        items: [{ title: "Enquiry Brief", meta: "Saved" }],
      },
    ],
  },
];

export function getProjectsForService(
  serviceId: ServiceId
): readonly ProjectBlueprintConfig[] {
  return PROJECT_BLUEPRINTS.filter(
    (project) => project.serviceCategory === serviceId
  );
}
