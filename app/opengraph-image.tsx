import { ImageResponse } from "next/og";
import { seoConfig } from "@/config/seo.config";

export const alt = seoConfig.defaultTitle;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

/**
 * Branded 1200x630 Open Graph / Twitter preview card rendered natively
 * using Next.js ImageResponse (zero external dependencies or assets).
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 82% 28%, rgba(99, 102, 241, 0.28) 0%, rgba(16, 20, 33, 0) 52%), linear-gradient(135deg, #0b1020 0%, #101421 56%, #181f38 100%)",
          color: "#F8FAFC",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "58px",
              height: "58px",
              borderRadius: "14px",
              background: "#6366F1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 900,
              color: "#FFFFFF",
            }}
          >
            SH.
          </div>
          <span
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#E2E8F0",
              letterSpacing: "-0.02em",
            }}
          >
            {seoConfig.name}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "64px",
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#F8FAFC",
            }}
          >
            <span>You bring the idea.</span>
            <span style={{ color: "#818CF8" }}>I build the reality.</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              fontWeight: 500,
              color: "#B0B6C4",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            {`${seoConfig.jobTitle} — Web applications, mobile apps and custom software for businesses and startups.`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.22)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#94A3B8",
          }}
        >
          <span>Full Stack • Mobile Apps • Custom Software</span>
          <span style={{ color: "#818CF8", fontWeight: 700 }}>
            {seoConfig.siteUrl
              ? seoConfig.siteUrl.replace(/^https?:\/\//, "")
              : "www.someshwarholkar.in"}
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
