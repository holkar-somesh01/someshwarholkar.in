import {
  Bell,
  CheckCircle2,
  Code2,
  Cpu,
  FolderKanban,
  Globe,
  Home,
  LayoutDashboard,
  Layers,
  Lock,
  Mail,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  Users,
  Workflow,
} from "lucide-react";
import type { ServiceId } from "@/config/services.config";

interface DemoScreenProps {
  readonly serviceId: ServiceId;
  readonly stepIndex: number;
}

/* ========================================================================= */
/* MONITOR DEMONSTRATION CANVASES (640 × 400 logical pixels, scaled via CSS) */
/* ========================================================================= */

function WebMonitorScreen({ stepIndex }: { readonly stepIndex: number }) {
  return (
    <div className="flex h-full w-full flex-col bg-[#0c1222] text-slate-100">
      {/* Browser chrome */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/10 bg-[#12192e] px-3.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <div className="flex items-center gap-2 rounded-md bg-white/8 px-4 py-1 text-[10px] text-slate-300">
          <Globe className="h-3 w-3 text-indigo-300" />
          <span>business-website.demo</span>
        </div>
        <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-indigo-200">
          Preview
        </span>
      </div>

      {/* Site navbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/8 px-6">
        <span className="text-[13px] font-black tracking-tight text-white">
          YourBrand<span className="text-indigo-400">.</span>
        </span>
        <nav className="flex items-center gap-5 text-[11px] font-medium text-slate-300">
          <span className={stepIndex === 0 ? "font-bold text-indigo-300" : ""}>
            Home
          </span>
          <span className={stepIndex === 1 ? "font-bold text-indigo-300" : ""}>
            Services
          </span>
          <span className={stepIndex === 2 ? "font-bold text-indigo-300" : ""}>
            Features
          </span>
          <span className={stepIndex === 3 ? "font-bold text-indigo-300" : ""}>
            Contact
          </span>
        </nav>
        <span className="rounded-md bg-indigo-500 px-3 py-1.5 text-[10px] font-bold text-white">
          Get Started
        </span>
      </div>

      {/* Active synchronized section */}
      <div className="relative flex-1 overflow-hidden p-6">
        {stepIndex === 0 && (
          <div className="services-demo-step flex h-full items-center justify-between gap-6">
            <div className="max-w-[330px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-2.5 py-1 text-[10px] font-semibold text-indigo-200">
                <Sparkles className="h-3 w-3" /> Modern Business Website
              </span>
              <h4 className="mt-3 text-[28px] font-black leading-[1.08] tracking-tight text-white">
                Build. Launch. <span className="text-indigo-400">Scale.</span>
              </h4>
              <p className="mt-2.5 text-[12px] leading-relaxed text-slate-300">
                Fast, responsive websites designed around your brand, customers,
                and real business goals.
              </p>
              <div className="mt-4 flex items-center gap-2.5">
                <span className="rounded-lg bg-indigo-500 px-4 py-2 text-[11px] font-bold text-white">
                  Explore Services →
                </span>
                <span className="rounded-lg border border-white/20 px-4 py-2 text-[11px] font-semibold text-slate-200">
                  Learn More
                </span>
              </div>
            </div>
            <div className="flex h-[200px] w-[210px] shrink-0 flex-col justify-between rounded-xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/30 via-[#17203d] to-[#0e1528] p-4">
              <div className="flex items-center justify-between">
                <Code2 className="h-5 w-5 text-indigo-300" />
                <span className="text-[10px] font-semibold text-indigo-200">
                  Responsive UI
                </span>
              </div>
              <div className="space-y-2">
                <div className="rounded-lg bg-white/10 px-3 py-2 text-[11px] font-semibold text-white">
                  Desktop &amp; Mobile Ready
                </div>
                <div className="rounded-lg bg-indigo-500/25 px-3 py-2 text-[11px] font-semibold text-indigo-100">
                  SEO Foundation Included
                </div>
                <div className="rounded-lg bg-white/10 px-3 py-2 text-[11px] font-semibold text-white">
                  Clean Enquiry Flows
                </div>
              </div>
            </div>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="services-demo-step flex h-full flex-col justify-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">
              Our Services
            </p>
            <h4 className="mt-1 text-[22px] font-black tracking-tight text-white">
              Solutions tailored to your business
            </h4>
            <div className="mt-5 grid grid-cols-3 gap-3.5">
              {[
                {
                  Icon: Globe,
                  title: "Business Sites",
                  desc: "Company portals, schools, and service websites.",
                },
                {
                  Icon: Layers,
                  title: "E-Commerce",
                  desc: "Product catalogs, cart flows, and payment setup.",
                },
                {
                  Icon: LayoutDashboard,
                  title: "Dashboards",
                  desc: "Admin panels, CRM views, and API integrations.",
                },
              ].map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="rounded-xl border border-white/12 bg-white/6 p-4"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/25 text-indigo-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-[13px] font-bold text-white">
                    {title}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-slate-300">
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {stepIndex === 2 && (
          <div className="services-demo-step flex h-full flex-col justify-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">
              Core Features
            </p>
            <h4 className="mt-1 text-[22px] font-black tracking-tight text-white">
              Built for performance and clarity
            </h4>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                "Responsive layout across mobile, tablet & desktop",
                "Technical SEO & clean semantic HTML structure",
                "Optimized image delivery & fast page rendering",
                "Secure backend, forms & third-party API support",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                  <p className="text-[12px] font-medium leading-snug text-slate-100">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {stepIndex === 3 && (
          <div className="services-demo-step flex h-full items-center justify-between gap-6">
            <div className="w-[46%]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                Contact Us
              </p>
              <h4 className="mt-1 text-[22px] font-black leading-tight text-white">
                Start your next project
              </h4>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate-300">
                Share your requirements for a tailored website plan and
                timeline.
              </p>
              <div className="mt-4 space-y-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-indigo-300" />
                  <span>enquiry@example.demo</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />
                  <span>Illustrative demo form</span>
                </div>
              </div>
            </div>
            <div className="w-[54%] rounded-xl border border-white/12 bg-white/6 p-4">
              <div className="space-y-2.5">
                <div className="rounded-lg border border-white/12 bg-[#0b1020] px-3 py-2 text-[11px] text-slate-300">
                  Full Name
                </div>
                <div className="rounded-lg border border-white/12 bg-[#0b1020] px-3 py-2 text-[11px] text-slate-300">
                  Email Address
                </div>
                <div className="h-14 rounded-lg border border-white/12 bg-[#0b1020] px-3 py-2 text-[11px] text-slate-300">
                  Tell us about your website requirements...
                </div>
                <div className="rounded-lg bg-indigo-500 py-2 text-center text-[11px] font-bold text-white">
                  Send Enquiry →
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MobileMonitorScreen({ stepIndex }: { readonly stepIndex: number }) {
  return (
    <div className="flex h-full w-full bg-[#0b1120] text-slate-100">
      {/* Sidebar */}
      <aside className="flex w-[148px] shrink-0 flex-col border-r border-white/10 bg-[#10182b] p-3.5">
        <div className="flex items-center gap-2 pb-3 text-[12px] font-black text-white">
          <Smartphone className="h-4 w-4 text-indigo-400" />
          <span>AppConsole</span>
        </div>
        <div className="space-y-1 text-[11px] font-medium">
          {[
            { idx: 0, Icon: LayoutDashboard, label: "Overview" },
            { idx: 1, Icon: Users, label: "App Users" },
            { idx: 2, Icon: Layers, label: "Content" },
            { idx: 3, Icon: Bell, label: "Activity" },
          ].map(({ idx, Icon, label }) => (
            <div
              key={label}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 ${
                stepIndex === idx
                  ? "bg-indigo-500/25 font-bold text-indigo-200"
                  : "text-slate-400"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-[9px] text-slate-400">
          Illustrative App Demo
        </div>
      </aside>

      {/* Main console pane */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
              Mobile App Management
            </p>
            <h4 className="text-[17px] font-black text-white">
              {stepIndex === 0 && "Workspace Overview"}
              {stepIndex === 1 && "Registered Users"}
              {stepIndex === 2 && "Content Library"}
              {stepIndex === 3 && "Activity Overview"}
            </h4>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
            API Synced (Demo)
          </span>
        </div>

        <div className="flex-1 pt-4">
          {stepIndex === 0 && (
            <div className="services-demo-step space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Platforms", value: "Android & iOS" },
                  { label: "Auth Flow", value: "Ready" },
                  { label: "Push Alerts", value: "Enabled" },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                  >
                    <p className="text-[10px] text-slate-400">{tile.label}</p>
                    <p className="mt-1 text-[14px] font-bold text-white">
                      {tile.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-4">
                <p className="text-[12px] font-bold text-indigo-200">
                  Synced with mobile companion
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  Manage screens, content updates, notifications, and app users
                  from one dashboard.
                </p>
              </div>
            </div>
          )}

          {stepIndex === 1 && (
            <div className="services-demo-step space-y-2.5">
              {[
                { name: "Account A", role: "Member", status: "Active" },
                { name: "Account B", role: "Subscriber", status: "Active" },
                { name: "Account C", role: "Member", status: "Invited" },
                { name: "Account D", role: "Admin", status: "Active" },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[12px]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500/25 text-indigo-200">
                      <User className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="font-semibold text-white">{row.name}</p>
                      <p className="text-[10px] text-slate-400">{row.role}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {stepIndex === 2 && (
            <div className="services-demo-step grid grid-cols-2 gap-3">
              {[
                "Featured Home Banner",
                "Service Categories",
                "Video & Lesson Modules",
                "Notification Templates",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <span className="inline-block rounded bg-indigo-500/20 px-2 py-0.5 text-[9px] font-bold uppercase text-indigo-200">
                    Published
                  </span>
                  <p className="mt-2 text-[12.5px] font-bold text-white">
                    {item}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Editable from admin panel
                  </p>
                </div>
              ))}
            </div>
          )}

          {stepIndex === 3 && (
            <div className="services-demo-step flex h-full flex-col justify-between">
              <div className="flex h-[175px] items-end gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                {[42, 68, 54, 86, 62, 78, 92].map((h, i) => (
                  <div
                    key={i}
                    className="flex flex-1 flex-col items-center gap-1.5"
                  >
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-indigo-600 to-indigo-400"
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[9px] text-slate-400">D{i + 1}</span>
                  </div>
                ))}
              </div>
              <p className="text-[10.5px] text-slate-400">
                Sample interface chart illustrating app activity reporting.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SoftwareMonitorScreen({ stepIndex }: { readonly stepIndex: number }) {
  return (
    <div className="flex h-full w-full bg-[#0a101e] text-slate-100">
      {/* Sidebar */}
      <aside className="flex w-[148px] shrink-0 flex-col border-r border-white/10 bg-[#0f1628] p-3.5">
        <div className="flex items-center gap-2 pb-3 text-[12px] font-black text-white">
          <Cpu className="h-4 w-4 text-indigo-400" />
          <span>OpsSuite</span>
        </div>
        <div className="space-y-1 text-[11px] font-medium">
          {[
            { idx: 0, Icon: LayoutDashboard, label: "Overview" },
            { idx: 1, Icon: Users, label: "Customers" },
            { idx: 2, Icon: FolderKanban, label: "Projects" },
            { idx: 3, Icon: Workflow, label: "Automation" },
          ].map(({ idx, Icon, label }) => (
            <div
              key={label}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-2 ${
                stepIndex === idx
                  ? "bg-indigo-500/25 font-bold text-indigo-200"
                  : "text-slate-400"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-[9px] text-slate-400">
          Desktop &amp; Web Software
        </div>
      </aside>

      {/* Main software body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
              Custom Business Software
            </p>
            <h4 className="text-[17px] font-black text-white">
              {stepIndex === 0 && "Operations Overview"}
              {stepIndex === 1 && "Customer Management"}
              {stepIndex === 2 && "Projects & Tasks"}
              {stepIndex === 3 && "Workflows & AI Integrations"}
            </h4>
          </div>
          <span className="rounded bg-white/10 px-2.5 py-1 text-[9.5px] font-semibold text-slate-200">
            Demo View
          </span>
        </div>

        <div className="flex-1 pt-4">
          {stepIndex === 0 && (
            <div className="services-demo-step space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Modules", value: "CRM · Tasks" },
                  { label: "Database", value: "Mongo / SQL" },
                  { label: "Access", value: "Role-Based" },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                  >
                    <p className="text-[10px] text-slate-400">{c.label}</p>
                    <p className="mt-1 text-[13.5px] font-bold text-white">
                      {c.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-[12px] font-bold text-white">
                  Unified Desktop, TV &amp; Web Workflows
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  Connect internal teams, backend APIs, reporting, and business
                  automation in one reliable workspace.
                </p>
              </div>
            </div>
          )}

          {stepIndex === 1 && (
            <div className="services-demo-step space-y-2">
              {[
                { org: "Client Workspace A", stage: "Active", owner: "Team 1" },
                { org: "Client Workspace B", stage: "Review", owner: "Team 2" },
                { org: "Client Workspace C", stage: "Onboarding", owner: "Team 1" },
                { org: "Client Workspace D", stage: "Active", owner: "Team 3" },
              ].map((row) => (
                <div
                  key={row.org}
                  className="grid grid-cols-[1.5fr_0.8fr_0.7fr] items-center rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[11.5px]"
                >
                  <span className="font-semibold text-white">{row.org}</span>
                  <span className="text-indigo-300">{row.stage}</span>
                  <span className="text-right text-slate-400">{row.owner}</span>
                </div>
              ))}
            </div>
          )}

          {stepIndex === 2 && (
            <div className="services-demo-step grid grid-cols-3 gap-3">
              {[
                {
                  col: "To Do",
                  items: ["Requirement spec", "API schema"],
                },
                {
                  col: "In Progress",
                  items: ["Module UI", "Database sync"],
                },
                {
                  col: "Completed",
                  items: ["Auth setup", "Initial QA"],
                },
              ].map((lane) => (
                <div
                  key={lane.col}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-indigo-300">
                    {lane.col}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {lane.items.map((task) => (
                      <div
                        key={task}
                        className="rounded-lg border border-white/10 bg-[#0b1120] p-2.5 text-[11px] font-medium text-slate-100"
                      >
                        {task}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {stepIndex === 3 && (
            <div className="services-demo-step space-y-3">
              {[
                {
                  title: "Automated Enquiry Routing",
                  desc: "Trigger notifications & record creation via REST API.",
                },
                {
                  title: "AI API Integration",
                  desc: "Assist internal workflows with structured summaries.",
                },
                {
                  title: "Scheduled Reporting",
                  desc: "Generate clean operational snapshots for management.",
                },
              ].map((flow) => (
                <div
                  key={flow.title}
                  className="flex items-center justify-between gap-3 rounded-xl border border-indigo-400/20 bg-indigo-500/10 p-3.5"
                >
                  <div>
                    <p className="text-[12.5px] font-bold text-white">
                      {flow.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      {flow.desc}
                    </p>
                  </div>
                  <Workflow className="h-5 w-5 shrink-0 text-indigo-300" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* SMARTPHONE DEMONSTRATION CANVASES (220 × 415 logical pixels, scaled CSS)  */
/* ========================================================================= */

function WebPhoneScreen({ stepIndex }: { readonly stepIndex: number }) {
  return (
    <div className="flex h-full w-full flex-col bg-[#0c1222] text-slate-100">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <span className="text-[13px] font-black text-white">
          YourBrand<span className="text-indigo-400">.</span>
        </span>
        <span className="text-[10px] font-semibold text-indigo-300">
          {["Home", "Services", "Features", "Contact"][stepIndex]}
        </span>
      </div>

      <div className="flex-1 overflow-hidden p-4">
        {stepIndex === 0 && (
          <div className="services-demo-step flex h-full flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-indigo-500/20 px-2.5 py-1 text-[9px] font-semibold text-indigo-200">
                Responsive Site
              </span>
              <h4 className="mt-3 text-[24px] font-black leading-[1.08] text-white">
                Build. Launch. <span className="text-indigo-400">Scale.</span>
              </h4>
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-300">
                Modern websites crafted for mobile &amp; desktop users.
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/15 p-3 text-[11px] font-semibold text-indigo-100">
                Fast · SEO Ready · Responsive
              </div>
              <div className="rounded-xl bg-indigo-500 py-2.5 text-center text-[12px] font-bold text-white">
                Get Started →
              </div>
            </div>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="services-demo-step space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Services
            </p>
            {["Business Websites", "E-Commerce", "Admin Dashboards"].map(
              (item) => (
                <div
                  key={item}
                  className="rounded-xl border border-white/12 bg-white/6 p-3.5 text-[12px] font-bold text-white"
                >
                  {item}
                </div>
              )
            )}
          </div>
        )}

        {stepIndex === 2 && (
          <div className="services-demo-step space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Features
            </p>
            {[
              "Mobile-first layouts",
              "Semantic SEO markup",
              "Fast loading assets",
              "Enquiry integration",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-[11.5px] text-slate-100"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        )}

        {stepIndex === 3 && (
          <div className="services-demo-step space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Contact
            </p>
            <h4 className="text-[16px] font-black text-white">Send Enquiry</h4>
            <div className="rounded-lg border border-white/12 bg-white/6 px-3 py-2.5 text-[11px] text-slate-300">
              Your Name
            </div>
            <div className="rounded-lg border border-white/12 bg-white/6 px-3 py-2.5 text-[11px] text-slate-300">
              Email Address
            </div>
            <div className="h-20 rounded-lg border border-white/12 bg-white/6 px-3 py-2.5 text-[11px] text-slate-300">
              Project details...
            </div>
            <div className="rounded-xl bg-indigo-500 py-2.5 text-center text-[12px] font-bold text-white">
              Submit →
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MobilePhoneScreen({ stepIndex }: { readonly stepIndex: number }) {
  return (
    <div className="flex h-full w-full flex-col bg-[#0b1120] text-slate-100">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <span className="text-[12px] font-black text-white">MyApp</span>
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
      </div>

      <div className="flex-1 overflow-hidden p-4">
        {stepIndex === 0 && (
          <div className="services-demo-step flex h-full flex-col justify-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/25 text-indigo-300">
              <Lock className="h-6 w-6" />
            </div>
            <h4 className="text-center text-[17px] font-black text-white">
              Welcome Back
            </h4>
            <div className="rounded-xl border border-white/12 bg-white/6 px-3 py-2.5 text-[11px] text-slate-300">
              Email or phone
            </div>
            <div className="rounded-xl border border-white/12 bg-white/6 px-3 py-2.5 text-[11px] text-slate-300">
              ••••••••
            </div>
            <div className="rounded-xl bg-indigo-500 py-2.5 text-center text-[12px] font-bold text-white">
              Sign In
            </div>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="services-demo-step space-y-3">
            <div className="rounded-xl bg-gradient-to-br from-indigo-500/45 to-violet-600/35 p-3.5">
              <p className="text-[10px] font-semibold text-indigo-100">
                Home Feed
              </p>
              <p className="mt-1 text-[14px] font-black text-white">
                Explore Modules
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {["Courses", "Updates", "Orders", "Support"].map((t) => (
                <div
                  key={t}
                  className="rounded-xl border border-white/10 bg-white/6 p-3 text-center text-[11px] font-bold text-white"
                >
                  {t}
                </div>
              ))}
            </div>
          </div>
        )}

        {stepIndex === 2 && (
          <div className="services-demo-step space-y-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/6 px-3 py-2 text-[11px] text-slate-300">
              <Search className="h-3.5 w-3.5" />
              <span>Browse content...</span>
            </div>
            {["Module 01", "Module 02", "Module 03"].map((m) => (
              <div
                key={m}
                className="rounded-xl border border-white/10 bg-white/6 p-3"
              >
                <p className="text-[12px] font-bold text-white">{m}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Synced with console
                </p>
              </div>
            ))}
          </div>
        )}

        {stepIndex === 3 && (
          <div className="services-demo-step flex h-full flex-col items-center justify-center space-y-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-500/25 text-indigo-200">
              <User className="h-8 w-8" />
            </div>
            <div>
              <p className="text-[15px] font-black text-white">Demo Member</p>
              <p className="text-[10.5px] text-slate-400">
                App Profile &amp; Settings
              </p>
            </div>
            <div className="w-full space-y-2 pt-2 text-left text-[11px]">
              <div className="flex items-center justify-between rounded-xl bg-white/6 px-3 py-2.5">
                <span>Notifications</span>
                <span className="text-indigo-300">On</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-white/6 px-3 py-2.5">
                <span>Preferences</span>
                <Settings className="h-3.5 w-3.5 text-slate-400" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom mobile navigation bar */}
      <div className="flex h-12 shrink-0 items-center justify-around border-t border-white/10 bg-[#10182b]">
        {[
          { idx: 1, Icon: Home },
          { idx: 2, Icon: Search },
          { idx: 3, Icon: User },
        ].map(({ idx, Icon }) => (
          <Icon
            key={idx}
            className={`h-4 w-4 ${
              stepIndex === idx ? "text-indigo-400" : "text-slate-500"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function SoftwarePhoneScreen({ stepIndex }: { readonly stepIndex: number }) {
  return (
    <div className="flex h-full w-full flex-col bg-[#0a101e] text-slate-100">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <span className="text-[12px] font-black text-white">OpsCompanion</span>
        <Bell className="h-4 w-4 text-indigo-300" />
      </div>

      <div className="flex-1 overflow-hidden p-4">
        {stepIndex === 0 && (
          <div className="services-demo-step space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Summary
            </p>
            <div className="rounded-xl bg-indigo-500/20 p-3.5">
              <p className="text-[11px] text-indigo-100">Workspace Status</p>
              <p className="mt-1 text-[16px] font-black text-white">
                All Connected
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-[11px] text-slate-200">
              CRM, tasks, and API automation synced across devices.
            </div>
          </div>
        )}

        {stepIndex === 1 && (
          <div className="services-demo-step space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Recent Activity
            </p>
            {[
              "Record updated",
              "Client status synced",
              "New enquiry logged",
            ].map((act) => (
              <div
                key={act}
                className="rounded-xl border border-white/10 bg-white/6 p-3 text-[11.5px] font-medium text-white"
              >
                {act}
              </div>
            ))}
          </div>
        )}

        {stepIndex === 2 && (
          <div className="services-demo-step space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Pending Tasks
            </p>
            {["Review workflow", "Approve module", "Check QA notes"].map(
              (task) => (
                <div
                  key={task}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 p-3 text-[11.5px] text-white"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400" />
                  <span>{task}</span>
                </div>
              )
            )}
          </div>
        )}

        {stepIndex === 3 && (
          <div className="services-demo-step space-y-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Notifications
            </p>
            {[
              "Automation run finished",
              "Report snapshot ready",
              "API health check ok",
            ].map((note) => (
              <div
                key={note}
                className="rounded-xl border border-indigo-400/20 bg-indigo-500/12 p-3 text-[11.5px] font-medium text-indigo-100"
              >
                {note}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function MonitorDemoScreen({ serviceId, stepIndex }: DemoScreenProps) {
  if (serviceId === "web-development") {
    return <WebMonitorScreen stepIndex={stepIndex} />;
  }
  if (serviceId === "mobile-app-development") {
    return <MobileMonitorScreen stepIndex={stepIndex} />;
  }
  return <SoftwareMonitorScreen stepIndex={stepIndex} />;
}

export function PhoneDemoScreen({ serviceId, stepIndex }: DemoScreenProps) {
  if (serviceId === "web-development") {
    return <WebPhoneScreen stepIndex={stepIndex} />;
  }
  if (serviceId === "mobile-app-development") {
    return <MobilePhoneScreen stepIndex={stepIndex} />;
  }
  return <SoftwarePhoneScreen stepIndex={stepIndex} />;
}
