"use client";

import "@/styles/contact-studio.css";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  X,
} from "lucide-react";
import {
  CONTACT_PROJECT_TYPES,
  mapEnquiryToProjectType,
  type EnquiryFormState,
  type ProjectTypeOption,
} from "@/config/contact.config";
import { profileConfig } from "@/config/profile.config";
import type { EnquiryContextData } from "@/config/services.config";
import { SectionTransition } from "@/components/ui/SectionTransition";

interface ContactSectionProps {
  readonly asPage?: boolean;
  readonly enquiry?: EnquiryContextData | null;
  readonly onClearEnquiry?: () => void;
}

function buildMailtoHref(subject: string, body: string): string {
  return `mailto:${profileConfig.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

function downloadVCard(): void {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${profileConfig.displayName}`,
    `TITLE:${profileConfig.title}`,
    `EMAIL;TYPE=INTERNET:${profileConfig.email}`,
    `TEL;TYPE=CELL:${profileConfig.phone}`,
    `URL:${profileConfig.websiteUrl}`,
    "END:VCARD",
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/vcard" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Someshwar-Holkar.vcf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Client Enquiry Studio (#contact):
 * Desktop (>= 1024px): Text LEFT, stitched navy leather clipboard form,
 * wax-sealed SH envelope (direct email), and embossed SH visiting card (vCard)
 * grounded on the wooden desk.
 * Mobile & Tablet (< 1024px): Heading & direct options above, clipboard form
 * set naturally over the matching portrait studio background.
 */
export function ContactSection({
  asPage = false,
  enquiry = null,
  onClearEnquiry,
}: ContactSectionProps) {
  const HeadingTag = asPage ? "h1" : "h2";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState(() =>
    mapEnquiryToProjectType(enquiry)
  );
  const [prevEnquiryKey, setPrevEnquiryKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot anti-spam
  const [formState, setFormState] = useState<EnquiryFormState>("IDLE");
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const enquiryKey = enquiry
    ? `${enquiry.serviceSelection}-${enquiry.requirementId ?? "none"}`
    : null;

  if (enquiryKey !== prevEnquiryKey) {
    setPrevEnquiryKey(enquiryKey);
    if (enquiry) {
      setProjectType(mapEnquiryToProjectType(enquiry));
    }
  }

  const draftSubject = `${projectType || "Project Enquiry"}${
    name.trim() ? ` — ${name.trim()}` : ""
  }`;
  const draftBody = [
    `Hi ${profileConfig.displayName},`,
    "",
    name.trim() ? `Name: ${name.trim()}` : null,
    email.trim() ? `Email: ${email.trim()}` : null,
    `Project type: ${projectType || enquiry?.serviceLabel || "Project Enquiry"}`,
    message.trim() ? `\n${message.trim()}` : "\nI would like to discuss my project requirements.",
  ]
    .filter(Boolean)
    .join("\n");

  const directEmailHref = buildMailtoHref(draftSubject, draftBody);
  const whatsappHref = `${profileConfig.social.whatsapp}?text=${encodeURIComponent(
    draftBody
  )}`;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (formState === "SUBMITTING") return;

    setFormState("VALIDATING");
    setFeedbackMessage(null);

    const errors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      errors.name = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }
    if (!projectType) {
      errors.projectType = "Please choose a project type.";
    }
    if (trimmedMessage.length < 10) {
      errors.message = "Please add a brief project description (10+ characters).";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormState("ERROR");
      setFeedbackMessage("Please fix the highlighted fields above.");
      return;
    }

    setFieldErrors({});
    setFormState("SUBMITTING");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          projectType,
          message: trimmedMessage,
          website,
        }),
      });

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !result.success) {
        if (result.errors) setFieldErrors(result.errors);
        setFormState("ERROR");
        setFeedbackMessage(
          result.message ||
            "Unable to submit right now. You can send this directly via Email or WhatsApp below."
        );
        return;
      }

      setFormState("SUCCESS");
      setFeedbackMessage(
        result.message || "Thank you — your enquiry has been sent."
      );
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch {
      setFormState("ERROR");
      setFeedbackMessage(
        "Network error while submitting. Please retry or send directly via Email or WhatsApp below."
      );
    }
  };

  const formContent = (
    <div className="contact-clipboard-wrap mx-auto w-full max-w-[430px] pt-5">
      {/* Stitched navy leather clipboard (brass clip lives inside as one physical object) */}
      <div className="contact-clipboard">
        {/* Brushed brass clip attached directly to the clipboard top edge */}
        <div aria-hidden="true" className="contact-brass-clip">
          <span className="contact-brass-clip-loop" />
          <span className="contact-brass-clip-bar" />
        </div>

        <div aria-hidden="true" className="contact-clipboard-stitch" />

        {/* Cream paper sheet */}
        <div className="contact-paper-sheet">
          <h3 className="font-display text-[1.4rem] font-black tracking-[-0.025em] text-[#171512]">
            Project enquiry
          </h3>

          {formState === "SUCCESS" ? (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 space-y-3 rounded-lg border border-emerald-600/25 bg-emerald-500/[0.08] p-4 text-sm text-[#171512]"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold">Enquiry received</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4f473b]">
                    {feedbackMessage}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormState("IDLE");
                  setFeedbackMessage(null);
                }}
                className="cursor-pointer text-xs font-bold text-[#3435d5] underline-offset-2 hover:underline"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-3.5 space-y-2.5">
              {/* Hidden honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1 block text-[11px] font-bold text-[#3b342a]"
                >
                  Full name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-10 w-full rounded-md border border-[#cfc3ae] bg-[#faf6ee] px-3 text-xs font-medium text-[#171512] placeholder:text-[#7c7160] focus:border-[#3435d5] focus:outline-none focus:ring-1 focus:ring-[#3435d5] sm:text-[13px] lg:h-9"
                />
                {fieldErrors.name && (
                  <p className="mt-0.5 text-[10.5px] font-semibold text-rose-700">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1 block text-[11px] font-bold text-[#3b342a]"
                >
                  Email address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-10 w-full rounded-md border border-[#cfc3ae] bg-[#faf6ee] px-3 text-xs font-medium text-[#171512] placeholder:text-[#7c7160] focus:border-[#3435d5] focus:outline-none focus:ring-1 focus:ring-[#3435d5] sm:text-[13px] lg:h-9"
                />
                {fieldErrors.email && (
                  <p className="mt-0.5 text-[10.5px] font-semibold text-rose-700">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-project-type"
                  className="mb-1 block text-[11px] font-bold text-[#3b342a]"
                >
                  Project type
                </label>
                <select
                  id="contact-project-type"
                  required
                  value={projectType}
                  onChange={(event) =>
                    setProjectType(event.target.value as ProjectTypeOption | "")
                  }
                  className="h-10 w-full cursor-pointer rounded-md border border-[#cfc3ae] bg-[#faf6ee] px-3 text-xs font-medium text-[#171512] focus:border-[#3435d5] focus:outline-none focus:ring-1 focus:ring-[#3435d5] sm:text-[13px] lg:h-9"
                >
                  <option value="">Select project type</option>
                  {CONTACT_PROJECT_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors.projectType && (
                  <p className="mt-0.5 text-[10.5px] font-semibold text-rose-700">
                    {fieldErrors.projectType}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1 block text-[11px] font-bold text-[#3b342a]"
                >
                  Project description
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  required
                  placeholder="Tell me about your project"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="w-full resize-none rounded-md border border-[#cfc3ae] bg-[#faf6ee] px-3 py-2 text-xs font-medium text-[#171512] placeholder:text-[#7c7160] focus:border-[#3435d5] focus:outline-none focus:ring-1 focus:ring-[#3435d5] sm:text-[13px]"
                />
                {fieldErrors.message && (
                  <p className="mt-0.5 text-[10.5px] font-semibold text-rose-700">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {formState === "ERROR" && feedbackMessage && (
                <div
                  role="alert"
                  className="space-y-2 rounded-md border border-rose-600/25 bg-rose-500/[0.08] p-2.5 text-[11px] text-[#1f1818]"
                >
                  <p className="flex items-start gap-1.5 font-semibold text-rose-800">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{feedbackMessage}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={directEmailHref}
                      className="inline-flex h-8 items-center gap-1 rounded bg-[#3435d5] px-2.5 text-[11px] font-bold text-white hover:bg-[#292ab3]"
                    >
                      <Mail className="h-3 w-3" />
                      <span>Email draft</span>
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 rounded border border-[#cfc3ae] bg-white px-2.5 text-[11px] font-bold text-[#171512]"
                    >
                      <MessageCircle className="h-3 w-3 text-[#3435d5]" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={formState === "SUBMITTING"}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#3435d5] px-5 text-xs font-bold text-white shadow-[0_8px_18px_-8px_rgba(52,53,213,0.6)] transition-colors hover:bg-[#292ab3] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3435d5] sm:text-sm lg:h-10"
              >
                {formState === "SUBMITTING" && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>
                  {formState === "SUBMITTING" ? "Sending…" : "Send enquiry"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  const leftContent = (
    <div className="flex flex-col items-start text-left">
      <p className="text-sm font-bold text-accent">Contact</p>
      <HeadingTag
        id="contact-heading"
        className="font-display mt-2 text-[clamp(2.25rem,3.9vw,3.45rem)] font-black leading-[1.03] tracking-[-0.03em] text-foreground"
      >
        Let&apos;s build{" "}
        <span className="block text-accent">something real.</span>
      </HeadingTag>
      <p className="mt-3.5 max-w-[34ch] text-sm leading-relaxed text-foreground/80 sm:text-[15px]">
        Have a project in mind? Tell me what you need, and let&apos;s discuss
        the right solution.
      </p>

      {enquiry && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex w-full max-w-[320px] items-start justify-between gap-2.5 rounded-lg border border-accent/30 bg-accent-soft px-3.5 py-2.5 text-xs text-foreground"
        >
          <div className="min-w-0">
            <p className="font-bold text-accent">Selected from Services</p>
            <p className="mt-0.5 truncate font-semibold">
              {enquiry.serviceLabel}
              {enquiry.requirementLabel ? ` · ${enquiry.requirementLabel}` : ""}
            </p>
          </div>
          {onClearEnquiry && (
            <button
              type="button"
              onClick={onClearEnquiry}
              aria-label="Clear selected enquiry"
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-col items-start gap-3">
        <a
          href={directEmailHref}
          className="group inline-flex items-center gap-2.5 text-sm font-bold text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <Mail
            className="h-4.5 w-4.5 text-foreground group-hover:text-accent"
            aria-hidden="true"
          />
          <span>Email me</span>
        </a>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2.5 text-sm font-bold text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <MessageCircle
            className="h-4.5 w-4.5 text-foreground group-hover:text-accent"
            aria-hidden="true"
          />
          <span>Message on WhatsApp</span>
        </a>

        <a
          href={profileConfig.social.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-1 inline-flex items-center gap-1.5 border-b border-accent pb-0.5 text-sm font-semibold text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span>Connect on LinkedIn</span>
          <ArrowRight
            className="h-3.5 w-3.5 text-accent transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`relative w-full scroll-mt-16 overflow-x-clip bg-background text-foreground ${
        asPage ? "pt-16" : ""
      }`}
    >
      {/* ================================================================== */}
      {/* Desktop (>= 1024px): Unified 1672×941 Contact Studio Scene         */}
      {/* ================================================================== */}
      <div
        className="relative hidden w-full lg:block"
        style={{ aspectRatio: "1672 / 941" }}
      >
        <div
          aria-hidden="true"
          className="contact-studio-bg pointer-events-none absolute inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="contact-left-scrim pointer-events-none absolute inset-0 z-10 hidden dark:block"
        />
        <SectionTransition
          edge="top"
          variant="gradient"
          heightClassName="h-[36px] xl:h-[52px]"
        />
        <SectionTransition
          edge="bottom"
          variant="gradient"
          heightClassName="h-[32px] xl:h-[44px]"
        />

        {/* Left Content Area over empty studio wall */}
        <div
          className="absolute z-20 flex flex-col justify-center"
          style={{
            left: "4.6%",
            top: "12%",
            width: "27%",
            bottom: "12%",
          }}
        >
          {leftContent}
        </div>

        {/* Cream envelope with violet SH wax seal resting on Contact tabletop */}
        <a
          href={directEmailHref}
          aria-label="Open direct email draft"
          title="Email me"
          className="contact-envelope absolute z-20 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          style={{
            left: "41%",
            top: "58%",
            width: "11%",
          }}
        >
          <span aria-hidden="true" className="contact-envelope-flap" />
          <span aria-hidden="true" className="contact-wax-seal">
            SH
          </span>
        </a>

        {/* Embossed dark navy SH visiting card resting below envelope on table */}
        <button
          type="button"
          onClick={downloadVCard}
          aria-label="Download Someshwar Holkar contact card (vCard)"
          title="Download contact card (vCard)"
          className="contact-biz-card absolute z-20 cursor-pointer transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          style={{
            left: "42%",
            top: "74%",
            width: "9.5%",
          }}
        >
          SH
        </button>

        {/* Right Tabletop: Stitched Navy Leather Clipboard with Enquiry Form */}
        <div
          className="absolute z-20"
          style={{
            left: "54.5%",
            bottom: "9%",
            width: "28.5%",
          }}
        >
          {formContent}
        </div>
      </div>

      {/* ================================================================== */}
      {/* Mobile & Tablet (< 1024px): Content Above + Portrait Studio Form   */}
      {/* ================================================================== */}
      <div className="lg:hidden">
        <div className="mx-auto max-w-[680px] px-4 pt-14 pb-8 sm:px-6 sm:pt-16">
          {leftContent}
        </div>

        <div className="relative w-full overflow-hidden px-4 py-12 sm:px-6 sm:py-14">
          <div
            aria-hidden="true"
            className="contact-mobile-bg pointer-events-none absolute inset-0 z-0"
          />
          <SectionTransition
            edge="top"
            variant="gradient"
            heightClassName="h-[36px]"
          />
          <SectionTransition
            edge="bottom"
            variant="gradient"
            heightClassName="h-[28px]"
          />
          <div className="relative z-10">{formContent}</div>
        </div>
      </div>
    </section>
  );
}
