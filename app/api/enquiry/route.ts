import { NextRequest, NextResponse } from "next/server";
import {
  CONTACT_PROJECT_TYPES,
  type ProjectTypeOption,
} from "@/config/contact.config";

const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function isAllowedProjectType(value: string): value is ProjectTypeOption {
  return (CONTACT_PROJECT_TYPES as readonly string[]).includes(value);
}

function sanitizeLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export async function POST(req: NextRequest) {
  const contentLength = Number(req.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        success: false,
        message: "Request payload is too large.",
        errors: {},
        data: null,
      },
      { status: 400 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many enquiry attempts. Please try again in a few minutes.",
        errors: {},
        data: null,
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JSON request body.",
        errors: {},
        data: null,
      },
      { status: 400 }
    );
  }

  // Honeypot anti-spam trap (silently reject bots)
  const website = typeof body.website === "string" ? body.website.trim() : "";
  if (website.length > 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Submission rejected.",
        errors: {},
        data: null,
      },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? sanitizeLine(body.name) : "";
  const email = typeof body.email === "string" ? sanitizeLine(body.email) : "";
  const projectType =
    typeof body.projectType === "string" ? sanitizeLine(body.projectType) : "";
  const message =
    typeof body.message === "string" ? body.message.trim() : "";

  const errors: Record<string, string> = {};

  if (!name || name.length < 2 || name.length > 100) {
    errors.name = "Please enter your full name (2–100 characters).";
  }

  if (
    !email ||
    email.length > 160 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  if (!projectType || !isAllowedProjectType(projectType)) {
    errors.projectType = "Please select a valid project type.";
  }

  if (!message || message.length < 10 || message.length > 2500) {
    errors.message = "Please enter a project description (10–2500 characters).";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Please correct the highlighted fields.",
        errors,
        data: null,
      },
      { status: 422 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL || "Portfolio Enquiry <onboarding@resend.dev>";

  if (!apiKey || !toEmail) {
    return NextResponse.json(
      {
        success: false,
        code: "EMAIL_NOT_CONFIGURED",
        message:
          "Direct email delivery is not configured yet. Please send your enquiry via Email or WhatsApp below.",
        errors: {},
        data: null,
      },
      { status: 503 }
    );
  }

  try {
    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Portfolio Enquiry: ${projectType} — ${name}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Project Type: ${projectType}`,
          "",
          message,
        ].join("\n"),
      }),
    });

    if (!emailResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to deliver your enquiry right now. Please try Email or WhatsApp below.",
          errors: {},
          data: null,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you — your enquiry has been sent successfully.",
        errors: {},
        data: null,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message:
          "A network error occurred while sending your enquiry. Please try again or use Email / WhatsApp.",
        errors: {},
        data: null,
      },
      { status: 500 }
    );
  }
}
