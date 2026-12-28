import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { DevelopmentNotice } from "@/components/ui/DevelopmentNotice";
import { seoConfig } from "@/config/seo.config";
import "./globals.css";

const satoshi = localFont({
  src: [
    {
      path: "./fonts/Satoshi-Variable.woff2",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "./fonts/Satoshi-VariableItalic.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
  variable: "--font-satoshi",
  display: "swap",
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F8FC" },
    { media: "(prefers-color-scheme: dark)", color: "#101421" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  ...(seoConfig.siteUrl
    ? {
        metadataBase: new URL(seoConfig.siteUrl),
        alternates: {
          canonical: "/",
        },
      }
    : {}),
  title: {
    default: seoConfig.defaultTitle,
    template: `%s | ${seoConfig.name}`,
  },
  description: seoConfig.defaultDescription,
  applicationName: seoConfig.siteName,
  icons: {
    icon: [
      { url: "/images/brand/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      {
        url: "/images/brand/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  authors: [
    {
      name: seoConfig.name,
      ...(seoConfig.siteUrl ? { url: seoConfig.siteUrl } : {}),
    },
  ],
  creator: seoConfig.name,
  keywords: [...seoConfig.keywords],
  robots: seoConfig.isPreviewDeployment
    ? {
        index: false,
        follow: false,
        googleBot: {
          index: false,
          follow: false,
        },
      }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
  openGraph: {
    type: "website",
    locale: seoConfig.locale,
    siteName: seoConfig.siteName,
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    ...(seoConfig.siteUrl ? { url: `${seoConfig.siteUrl}/` } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${satoshi.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <DevelopmentNotice />
        </ThemeProvider>
      </body>
    </html>
  );
}
