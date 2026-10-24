"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  GraduationCap,
  Layers,
  Sparkles,
  Workflow,
} from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  active?: boolean;
  icon?: string;
};

export type Chapter = {
  title: string;
  description: string;
  slug: string;
  href?: string;
  badge?: string;
  readingTime?: string;
  level?: string;
};

type Props = {
  brandLabel?: string;
  sidebarTitle: string;
  sidebarSubtitle: string;
  sidebarItems: NavItem[];
  pageTitle: string;
  pageDescription: string;
  chapters: Chapter[];
  baseHref: string;
};

// Map tracks to their corresponding Visual Architecture Graph phase
function resolveRoadmapPhaseHref(baseHref: string): string {
  const lower = baseHref.toLowerCase();
  if (lower.includes("python")) return "/roadmap/visual/phase-1";
  if (lower.includes("math")) return "/roadmap/visual/phase-2";
  if (lower.includes("data-handling")) return "/roadmap/visual/phase-3";
  if (lower.includes("machine-learning")) return "/roadmap/visual/phase-4";
  if (lower.includes("deep-learning")) return "/roadmap/visual/phase-5";
  if (lower.includes("dsa")) return "/roadmap/visual/phase-6";
  if (lower.includes("generative-ai") || lower.includes("llm") || lower.includes("rag"))
    return "/roadmap/visual/phase-7";
  if (lower.includes("ai-engineering")) return "/roadmap/visual/phase-8";
  if (lower.includes("backend")) return "/roadmap/visual/phase-9";
  if (lower.includes("ai-specializations")) return "/roadmap/visual/phase-10";
  return "/roadmap";
}

// Map tracks to default interactive lab simulation
function resolveTrackLabHref(baseHref: string): string {
  const lower = baseHref.toLowerCase();
  if (lower.includes("python")) return "/ai-lab?lab=sorting-algorithms";
  if (lower.includes("math")) return "/ai-lab?lab=matrix-mixing-eigenvectors";
  if (lower.includes("data-handling")) return "/ai-lab?lab=gaussian-distributions";
  if (lower.includes("machine-learning")) return "/ai-lab?lab=optimizer-arena";
  if (lower.includes("deep-learning")) return "/ai-lab?lab=neural-playground";
  if (lower.includes("dsa")) return "/ai-lab?lab=graph-pathfinding";
  if (lower.includes("generative-ai") || lower.includes("llm"))
    return "/ai-lab?lab=attention-studio";
  if (lower.includes("ai-engineering")) return "/ai-lab?lab=quantization-studio";
  if (lower.includes("backend")) return "/ai-lab?lab=boolean-logic-gates";
  if (lower.includes("ai-specializations")) return "/ai-lab?lab=convolution-studio";
  return "/ai-lab";
}

export default function CourseCatalogClient({
  brandLabel: _brandLabel = "First Principles AI",
  sidebarTitle,
  sidebarSubtitle,
  sidebarItems,
  pageTitle,
  pageDescription,
  chapters,
  baseHref,
}: Props) {
  const backHref =
    sidebarItems.find((item) => item.label === "All Courses")?.href.replace(/^\/learn/, "/ai-ml") ??
    "/ai-ml";

  const cleanSidebarItems = useMemo(() => {
    return sidebarItems.map((item) => ({
      ...item,
      href: item.href.replace(/^\/learn/, "/ai-ml"),
    }));
  }, [sidebarItems]);

  const cleanBaseHref = baseHref.replace(/^\/learn/, "/ai-ml");
  const roadmapHref = resolveRoadmapPhaseHref(cleanBaseHref);
  const labHref = resolveTrackLabHref(cleanBaseHref);

  // Map all chapters without arbitrary slicing so all units are accessible
  const masonryItems = useMemo(() => {
    return chapters.map((ch, index) => {
      const variant =
        index === 0
          ? "hero"
          : index === 1
            ? "wide"
            : index === 2 || index === 3
              ? "featured"
              : "regular";
      return { ch, index, variant } as const;
    });
  }, [chapters]);

  return (
    <div className="flex h-full min-h-screen overflow-hidden bg-[#f7f9fb] text-slate-900 font-sans">
      {/* 1. LEFT SIDEBAR (Desktop) */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col space-y-2 border-r border-slate-200/80 bg-white py-6 lg:flex z-20">
        <div className="mb-4 px-6">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00D2B4] animate-pulse" />
            <span className="text-[11px] font-mono font-bold tracking-wider text-slate-400 uppercase">
              Curriculum Catalog
            </span>
          </div>
          <h2 className="text-xl font-black text-[#0F172A] tracking-tight">{sidebarTitle}</h2>
          <p className="text-[10px] uppercase tracking-widest text-slate-500 font-mono mt-0.5">
            {sidebarSubtitle}
          </p>
          <Link
            className="mt-4 inline-flex items-center gap-2 py-1.5 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
            href={backHref}
          >
            <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
            <span>Back to Track Hub</span>
          </Link>
        </div>

        {/* Sidebar Domain Category Navigation */}
        <div className="px-4 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
          Domain Categories
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {cleanSidebarItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.active
                  ? "flex items-center gap-3 bg-[#0F172A] px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wide text-[#00D2B4] transition-all shadow-xs"
                  : "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] transition-all"
              }
            >
              <span className={`material-symbols-outlined text-base ${item.active ? "text-[#00D2B4]" : "text-slate-400"}`}>
                {item.icon ?? "school"}
              </span>
              <span className="line-clamp-1">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Quick External Workstation Launchers */}
        <div className="mt-auto space-y-1 border-t border-slate-100 pt-3 px-3">
          <Link
            href={roadmapHref}
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-mono font-semibold text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 rounded-lg transition-all"
          >
            <Workflow className="h-4 w-4 text-[#00D2B4]" />
            <span>Visual Roadmap</span>
          </Link>
          <Link
            href={labHref}
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-mono font-semibold text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 rounded-lg transition-all"
          >
            <FlaskConical className="h-4 w-4 text-[#00D2B4]" />
            <span>AI Simulation Lab</span>
          </Link>
          <Link
            href="/practice"
            className="flex items-center gap-2.5 px-3 py-2 text-xs font-mono font-semibold text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 rounded-lg transition-all"
          >
            <Code2 className="h-4 w-4 text-slate-400" />
            <span>Practice Ground</span>
          </Link>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-8 pb-20 pt-6 lg:ml-64">
        <div className="mx-auto max-w-6xl">
          {/* Top Platform Routing & Breadcrumbs Bar ("The Best Place" Connection) */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
            {/* Breadcrumb Path */}
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
              <Link href="/roadmap" className="hover:text-[#0F172A] transition-colors">
                Roadmap
              </Link>
              <span className="text-slate-300">/</span>
              <Link href={backHref} className="hover:text-[#0F172A] transition-colors">
                {sidebarSubtitle}
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-bold text-[#0F172A]">{sidebarTitle}</span>
            </div>

            {/* Cross-Platform Quick Switcher Pills */}
            <div className="flex items-center gap-2">
              <Link
                href={roadmapHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-white text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-[#0F172A] transition-all"
                title="View in interactive flowchart architecture"
              >
                <Workflow className="h-3.5 w-3.5 text-[#00A890]" />
                <span>Roadmap Graph</span>
              </Link>

              <Link
                href={labHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200/80 bg-teal-50/50 text-xs font-semibold text-[#008272] shadow-2xs hover:bg-teal-50 transition-all"
                title="Launch associated interactive simulation lab"
              >
                <FlaskConical className="h-3.5 w-3.5 text-[#00A890]" />
                <span>Launch Lab</span>
              </Link>

              <Link
                href={backHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200/80 bg-white text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-[#0F172A] transition-all"
                title="Switch to editorial syllabus table"
              >
                <Layers className="h-3.5 w-3.5 text-slate-500" />
                <span>Syllabus View</span>
              </Link>
            </div>
          </div>

          {/* Mobile Category Horizontal Scrollbar */}
          <div className="lg:hidden mb-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {cleanSidebarItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition shrink-0 ${
                  item.active
                    ? "bg-[#0F172A] text-[#00D2B4]"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Page Hero Header */}
          <header className="mb-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-teal-50 border border-teal-200/60 text-[#008272] font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                <span>Domain Unit Modules</span>
              </span>
              <span className="text-xs font-mono text-slate-400">
                {chapters.length} Rigorous Units · First Principles Theory & Code
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#0F172A] mb-3">
              {pageTitle}
            </h1>
            <p className="max-w-3xl text-base sm:text-lg text-slate-600 leading-relaxed font-sans font-normal">
              {pageDescription}
            </p>
          </header>

          {/* MODULE UNITS MASONRY / GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {masonryItems.map(({ ch, index, variant }) => {
              const unitNum = `Unit ${String(index + 1).padStart(2, "0")}`;
              const targetHref = ch.href ?? `${cleanBaseHref}/${ch.slug}`;

              // 1. HERO SPOTLIGHT CARD (Index 0)
              if (variant === "hero") {
                return (
                  <Link
                    key={ch.slug}
                    href={targetHref}
                    className="md:col-span-2 lg:col-span-2 relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#0F172A] p-8 sm:p-10 text-white shadow-xl group border border-slate-800 hover:border-[#00D2B4]/60 hover:-translate-y-1.5 transition-all duration-300"
                  >
                    <div className="z-10 max-w-xl">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#00D2B4]/15 border border-[#00D2B4]/30 text-[#00D2B4] font-mono text-xs font-bold uppercase tracking-wider">
                          {unitNum} · Foundation
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          Primary Starting Point
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug mb-3 text-white group-hover:text-[#00D2B4] transition-colors">
                        {ch.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 mb-8 line-clamp-2 leading-relaxed">
                        {ch.description}
                      </p>

                      <div className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] shadow-md group-hover:bg-[#00baa0] transition-all">
                        <span>Launch Unit Lesson</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>

                    <div className="absolute -bottom-10 -right-10 opacity-10 transition-transform duration-500 group-hover:scale-110 pointer-events-none">
                      <Cpu className="w-64 h-64 text-[#00D2B4]" />
                    </div>
                  </Link>
                );
              }

              // 2. WIDE ARCHITECTURE CARD (Index 1)
              if (variant === "wide") {
                return (
                  <Link
                    key={ch.slug}
                    href={targetHref}
                    className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 p-8 text-white shadow-lg group border border-slate-800 hover:border-[#00D2B4]/50 hover:-translate-y-1.5 transition-all duration-300"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-teal-400 font-mono text-[11px] font-bold uppercase tracking-wider">
                          {unitNum}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          Core Track
                        </span>
                      </div>
                      <h3 className="text-xl font-bold leading-snug text-white mb-2 group-hover:text-[#00D2B4] transition-colors">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                        {ch.description}
                      </p>
                    </div>

                    <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-bold text-[#00D2B4]">
                      <span>Open Module Unit</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              }

              // 3. FEATURED MASTERY CARD (Index 2, 3)
              if (variant === "featured") {
                return (
                  <Link
                    key={ch.slug}
                    href={targetHref}
                    className="relative flex flex-col justify-between rounded-3xl bg-white p-7 shadow-2xs border border-slate-200/90 group hover:border-[#00D2B4] hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200/50 text-[#008272] font-mono text-[11px] font-bold uppercase tracking-wider">
                          {unitNum}
                        </span>
                        <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center text-[#008272] group-hover:scale-110 transition-transform">
                          <Sparkles className="h-4 w-4" />
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-[#0F172A] mb-2 leading-snug group-hover:text-[#008272] transition-colors">
                        {ch.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {ch.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-bold text-[#008272]">
                      <span>Read First Principles</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              }

              // 4. REGULAR UNIT CARD (All other units)
              return (
                <Link
                  key={ch.slug}
                  href={targetHref}
                  className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 transition-all duration-300 hover:border-[#00D2B4] hover:shadow-md hover:-translate-y-1.5 shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono text-[11px] font-bold uppercase tracking-wider group-hover:bg-teal-50 group-hover:text-[#008272] transition-colors">
                        {unitNum}
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-teal-50 group-hover:text-[#008272] transition-colors">
                        <BookOpen className="h-4 w-4" />
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-[#0F172A] mb-2 leading-snug group-hover:text-[#008272] transition-colors">
                      {ch.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {ch.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-semibold text-slate-500 group-hover:text-[#0F172A]">
                    <span>Start Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#00D2B4] transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
