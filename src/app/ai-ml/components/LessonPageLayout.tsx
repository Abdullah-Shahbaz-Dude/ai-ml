"use client";

import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import { slugifyHeading } from "@/lib/slugifyHeading";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import logo from "@/app/logo.png";
import AcademyVideoCard from "@/app/academy/components/AcademyVideoCard";
import LessonTabExerciseView, { getExercisesForLesson } from "./LessonTabExerciseView";
import LessonTabExamplesView, { getExamplesForLesson } from "./LessonTabExamplesView";
import LessonTabLabView from "./LessonTabLabView";
import LessonTabQuizView, { getQuizForLesson } from "./LessonTabQuizView";

export type LessonReaderTab =
  | "theory"
  | "exercise"
  | "examples"
  | "lab"
  | "lecture"
  | "quiz";

const READER_TABS: Array<{ id: LessonReaderTab; label: string; icon: string }> = [
  { id: "theory", label: "Theory", icon: "menu_book" },
  { id: "exercise", label: "Exercises", icon: "edit_note" },
  { id: "examples", label: "Examples", icon: "lightbulb" },
  { id: "lab", label: "Lab", icon: "science" },
  { id: "lecture", label: "Lecture", icon: "smart_display" },
  { id: "quiz", label: "Quiz", icon: "quiz" },
];

export type TocItem = {
  depth: number;
  id: string;
  text: string;
};

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split("\n");
  const toc: TocItem[] = [];
  const seen = new Map<string, number>();

  for (const line of lines) {
    const m = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const depth = m[1].length;
    const text = m[2].replace(/`/g, "").trim();
    let id = slugifyHeading(text);
    const count = (seen.get(id) ?? 0) + 1;
    seen.set(id, count);
    if (count > 1) id = `${id}-${count}`;
    toc.push({ depth, id, text });
  }

  return toc;
}

export function getDynamicToc(
  activeTab: LessonReaderTab,
  markdown: string,
  lessonTitle: string,
): TocItem[] {
  if (activeTab === "theory") {
    return extractToc(markdown);
  }

  if (activeTab === "examples") {
    const examples = getExamplesForLesson(lessonTitle);
    return examples.map((eg, idx) => ({
      id: `example-${idx + 1}`,
      text: `Example 0${idx + 1}: ${eg.title}`,
      depth: 2,
    }));
  }

  if (activeTab === "exercise") {
    const exercises = getExercisesForLesson(lessonTitle);
    const items: TocItem[] = [];
    exercises.mcqs.forEach((mcq, idx) => {
      items.push({
        id: mcq.id,
        text: `MCQ 0${idx + 1}: ${mcq.title || mcq.question.slice(0, 32)}`,
        depth: 2,
      });
    });
    exercises.conceptual.forEach((c, idx) => {
      items.push({
        id: c.id,
        text: `SLO 0${idx + 1}: ${c.title}`,
        depth: 2,
      });
    });
    items.push({
      id: "sec-coding-challenge",
      text: "Coding Challenge",
      depth: 2,
    });
    return items;
  }

  if (activeTab === "quiz") {
    const questions = getQuizForLesson(lessonTitle);
    const items: TocItem[] = [];
    questions.forEach((q, idx) => {
      items.push({
        id: q.id,
        text: `Question 0${idx + 1}: ${q.title || q.question.slice(0, 32)}`,
        depth: 2,
      });
    });
    items.push({ id: "quiz-actions", text: "Scorecard & Results", depth: 2 });
    return items;
  }

  if (activeTab === "lab") {
    return [
      { id: "lab-header", text: "Interactive Sandbox", depth: 2 },
      { id: "lab-resources", text: "AI Studios & Workstations", depth: 2 },
      { id: "lab-editor", text: "Python Scratchpad", depth: 2 },
      { id: "lab-terminal", text: "Execution Terminal", depth: 2 },
    ];
  }

  if (activeTab === "lecture") {
    return [
      { id: "lecture-header", text: "Lecture Overview", depth: 2 },
      { id: "lecture-player", text: "Video Walkthrough", depth: 2 },
      { id: "lecture-sync", text: "Lecture Resources", depth: 2 },
    ];
  }

  return [];
}

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export type LessonSideNavItem = {
  label: string;
  href: string;
  active?: boolean;
};

type LessonVideoProp = {
  title: string;
  youtubeId?: string | null;
  channelUrl?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  watchUrl?: string | null;
};

type Props = {
  sectionLabel: string;
  sectionSlug: string;
  categorySlug: string;
  topicsInCategory: LearnTopicMeta[];
  currentTopicSlug: string;
  meta?: LearnTopicMeta;
  markdown: string;
  children: ReactNode;
  sideNavItems?: LessonSideNavItem[];
  backHref?: string;
  sidebarKicker?: string;
  sidebarTitle?: string;
  variant?: "default" | "academy";
  video?: LessonVideoProp | null;
};

export default function LessonPageLayout({
  sectionLabel,
  sectionSlug,
  categorySlug,
  topicsInCategory,
  currentTopicSlug,
  meta,
  markdown,
  children,
  sideNavItems,
  backHref,
  sidebarKicker,
  sidebarTitle,
  variant = "default",
  video = null,
}: Props) {
  const [activeTab, setActiveTab] = useState<LessonReaderTab>("theory");
  const currentLessonTitle =
    meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug);
  const currentToc = useMemo(() => {
    return getDynamicToc(activeTab, markdown, currentLessonTitle);
  }, [activeTab, markdown, currentLessonTitle]);

  const mainRef = useRef<HTMLElement>(null);
  const [leftNavOpen, setLeftNavOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aiml_left_nav_open");
      if (saved !== null) {
        setLeftNavOpen(saved === "true");
        return;
      }
    } catch {}
    if (window.innerWidth >= 1200) {
      setLeftNavOpen(true);
    }
  }, []);

  const updateLeftNavOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    setLeftNavOpen((prev) => {
      const next = typeof value === "function" ? value(prev) : value;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("aiml_left_nav_open", String(next));
        } catch {}
      }
      return next;
    });
  };

  const [rightTocOpen, setRightTocOpen] = useState(false);
  const [activeTocId, setActiveTocId] = useState<string | null>(
    () => currentToc[0]?.id ?? null,
  );
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setActiveTocId(currentToc[0]?.id ?? null);
  }, [activeTab]);

  const scrollToSection = (id: string) => {
    setActiveTocId(id);
    if (activeTab === "theory") {
      const target = document.getElementById(id);
      if (target && mainRef.current) {
        const mainRect = mainRef.current.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const currentScroll = mainRef.current.scrollTop;
        const targetOffset = targetRect.top - mainRect.top + currentScroll - 24;
        mainRef.current.scrollTo({
          top: Math.max(0, targetOffset),
          behavior: "smooth",
        });
      }
    } else {
      mainRef.current?.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const onScroll = () => {
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll > 0) {
        setScrollProgress(
          Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100)),
        );
      }
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        updateLeftNavOpen(false);
        setRightTocOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (activeTab !== "theory" || currentToc.length === 0) return;

    let observer: IntersectionObserver | null = null;
    let scrollTarget: HTMLElement | Window | null = null;
    let onScroll: (() => void) | null = null;

    const timer = setTimeout(() => {
      const els = currentToc
        .map((t) => document.getElementById(t.id))
        .filter((el): el is HTMLElement => !!el);
      if (els.length === 0) return;

      const scrollRoot = mainRef.current;
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((e) => e.isIntersecting);
          if (visible.length === 0) return;

          const withTop = visible
            .map((e) => ({
              id: (e.target as HTMLElement).id,
              top: e.boundingClientRect.top,
            }))
            .filter((e) => !!e.id);
          if (withTop.length === 0) return;

          const below = withTop
            .filter((e) => e.top >= 0)
            .sort((a, b) => a.top - b.top);
          const best =
            below[0] ?? withTop.sort((a, b) => b.top - a.top)[0] ?? null;
          if (best?.id) setActiveTocId(best.id);
        },
        {
          root: scrollRoot,
          threshold: [0],
          rootMargin: "0px 0px -70% 0px",
        },
      );

      for (const el of els) observer.observe(el);

      onScroll = () => {
        const scrollEl = scrollRoot ?? document.documentElement;
        const bottomGap =
          scrollEl.scrollHeight - (scrollEl.scrollTop + scrollEl.clientHeight);
        if (bottomGap <= 2) {
          const last = currentToc[currentToc.length - 1];
          if (last?.id) setActiveTocId(last.id);
        }
      };

      scrollTarget = scrollRoot ?? window;
      scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (observer) {
        observer.disconnect();
      }
      if (scrollTarget && onScroll) {
        scrollTarget.removeEventListener("scroll", onScroll);
      }
    };
  }, [currentToc, activeTab]);

  const sortedTopics = [...topicsInCategory].sort((a, b) => {
    const aOrder = a.frontmatter.order;
    const bOrder = b.frontmatter.order;
    if (typeof aOrder === "number" || typeof bOrder === "number") {
      return (aOrder ?? 1e9) - (bOrder ?? 1e9);
    }
    const aTitle = a.frontmatter.title || a.slug;
    const bTitle = b.frontmatter.title || b.slug;
    return aTitle.localeCompare(bTitle);
  });

  const derivedNav: LessonSideNavItem[] = sortedTopics.map((t) => ({
    label: t.frontmatter.title ?? t.slug,
    href: `/learn/${sectionSlug}/${categorySlug}/${t.slug}`,
    active: t.slug === currentTopicSlug,
  }));
  const navItems =
    sideNavItems && sideNavItems.length > 0 ? sideNavItems : derivedNav;
  const currentNavIdx = navItems.findIndex((t) => t.active);
  const prevNav = currentNavIdx > 0 ? navItems[currentNavIdx - 1] : undefined;
  const nextNav =
    currentNavIdx >= 0 && currentNavIdx < navItems.length - 1
      ? navItems[currentNavIdx + 1]
      : undefined;
  const rawIndexHref = backHref ?? `/learn/${sectionSlug}`;
  const indexHref = rawIndexHref.replace(/^\/learn(\/|$)/, "/ai-ml$1");
  const backLabel =
    sidebarTitle?.trim() ||
    (sectionSlug === "python" ? "Python Course" : `${sectionLabel || "Course"} Course`);
  const academy = variant === "academy";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f7f9fb]">
      {/* Reader Top Header: Full-width across entire screen so items never squeeze or mix */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200 bg-white/95 backdrop-blur-md shrink-0 w-full">
        {/* Scroll Reading Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-100/70 overflow-hidden pointer-events-none">
          <div
            className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 transition-all duration-75 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
        <div className="flex h-full w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="flex shrink-0 items-center text-indigo-800 hover:opacity-80 transition-opacity"
              aria-label="Home"
            >
              <Image
                src={logo}
                alt="FirstPrinciplesAI"
                width={34}
                height={34}
                className="h-8 w-8 object-contain"
                priority
              />
            </Link>
            <div className="h-4 w-px bg-slate-200" aria-hidden="true" />
            <button
              type="button"
              onClick={() => updateLeftNavOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all shadow-2xs shrink-0 ${
                leftNavOpen
                  ? "border-blue-300 bg-blue-50 text-blue-800"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/40"
              }`}
              aria-label={
                leftNavOpen ? "Close lessons drawer" : "Open lessons drawer"
              }
            >
              <span className="material-symbols-outlined text-[16px] text-slate-500">
                menu
              </span>
              <span>Lessons</span>
            </button>
          </div>

          {/* Center Segmented Reader Tabs */}
          <nav
            className="hidden lg:flex items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/80 shrink-0"
            aria-label="Learning modes"
          >
            {READER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                    active
                      ? "bg-white text-blue-700 shadow-2xs font-bold border border-slate-200"
                      : "text-slate-600 hover:text-blue-700 hover:bg-slate-200/60"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[15px] ${
                      active ? "text-blue-600" : "text-slate-500"
                    }`}
                    style={
                      active ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                  >
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {currentNavIdx >= 0 ? (
              <span className="hidden xl:inline-block text-[12px] font-medium text-slate-500">
                Unit {currentNavIdx + 1} of {navItems.length}
              </span>
            ) : null}

            <Link
              href="/practice"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-all shadow-2xs"
            >
              <span className="material-symbols-outlined text-[13px] text-blue-600">
                code
              </span>
              <span>Pyodide Sandbox</span>
            </Link>

            <button
              type="button"
              onClick={() => setRightTocOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all shadow-2xs ${
                rightTocOpen
                  ? "border-blue-300 bg-blue-50 text-blue-800"
                  : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50/40"
              }`}
              aria-label={
                rightTocOpen ? "Close outline drawer" : "Open page outline"
              }
            >
              <span className="material-symbols-outlined text-[16px] text-slate-500">
                toc
              </span>
              <span>Outline</span>
              {currentToc.length > 0 ? (
                <span className="ml-0.5 rounded-full bg-blue-100/70 px-1.5 py-0.2 text-[10px] font-bold text-blue-700">
                  {currentToc.length}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Responsive Tab Bar */}
        <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto px-4 py-2 border-t border-slate-200 bg-slate-50/80 scrollbar-none">
          {READER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  active
                    ? "bg-white text-blue-700 border border-blue-200 shadow-2xs font-bold"
                    : "text-slate-600 hover:text-blue-700 bg-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[15px] ${
                    active ? "text-blue-600" : ""
                  }`}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Symmetrical 3-Column Body Below Header */}
      <div className="flex flex-1 min-h-0 w-full overflow-hidden relative">
        {/* Left Drawer Backdrop (Mobile only: transparent click catcher so reading area is never darkened or blurred) */}
        {leftNavOpen ? (
          <div
            className="fixed inset-0 top-14 z-40 bg-black/5 lg:hidden"
            onClick={() => updateLeftNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        {/* Left Navigation Sidebar / Drawer */}
        <aside
          className={`fixed lg:relative left-0 top-14 lg:top-0 z-50 lg:z-10 flex h-[calc(100vh-3.5rem)] lg:h-full flex-col justify-between border-r border-slate-200 bg-white transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
            leftNavOpen
              ? "translate-x-0 w-72 sm:w-80 shadow-xl lg:shadow-none"
              : "-translate-x-full lg:translate-x-0 w-72 sm:w-80 lg:w-0 lg:border-r-0 shadow-none"
          }`}
          aria-label="Lessons navigation drawer"
        >
          <div className="w-72 sm:w-80 h-full flex flex-col justify-between shrink-0">
            <div className="mb-2 px-5 pt-4 shrink-0 flex items-center justify-between border-b border-slate-100 pb-3">
              <Link
                href={indexHref}
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base">
                  arrow_back
                </span>
                <span>{backLabel}</span>
              </Link>
              <button
                type="button"
                onClick={() => updateLeftNavOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                aria-label="Close lessons drawer"
                title="Collapse sidebar"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
            </div>

            <nav className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 pb-6">
              {navItems.map((item, idx) => {
                const active = !!item.active;
                const numStr = String(idx + 1).padStart(2, "0");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        updateLeftNavOpen(false);
                      }
                    }}
                    className={`group flex items-center justify-between py-3 px-4 transition-all ${
                      active
                        ? "bg-blue-50/60 text-blue-900 font-medium"
                        : "text-slate-700 hover:bg-slate-50 hover:text-blue-900 hover:pl-5"
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0 flex-1">
                      <span
                        className={`text-xs font-mono shrink-0 ${
                          active
                            ? "font-bold text-blue-600"
                            : "text-slate-400 group-hover:text-blue-600 transition-colors"
                        }`}
                      >
                        {numStr}
                      </span>
                      <span
                        className={`text-xs sm:text-[13px] leading-snug ${
                          active
                            ? "font-semibold text-blue-900"
                            : "font-normal text-slate-700 group-hover:text-blue-900 transition-colors"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[15px] shrink-0 ml-2 transition-transform ${
                        active
                          ? "text-blue-600"
                          : "text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1"
                      }`}
                    >
                      arrow_forward
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Focus Reading Container */}
        <main
          ref={mainRef}
          className={
            academy
              ? "relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-[#f7f9fb]"
              : "relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-white"
          }
        >


        <div
          className={
            academy
              ? "mx-auto w-full max-w-3xl px-6 pt-6 pb-12 md:px-8 md:pt-7 md:pb-16"
              : "mx-auto w-full max-w-3xl px-4 pt-6 pb-12 sm:px-6 md:px-8 md:pt-7 md:pb-16"
          }
        >
          {activeTab === "theory" ? (
            <div className="space-y-6">
              <header className="relative border-b border-slate-200/80 pb-6 mb-8">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50/80 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200/60">
                    <span className="material-symbols-outlined text-[14px]">school</span>
                    {sectionLabel} • {sidebarTitle || "Basic Level"}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <span className="material-symbols-outlined text-[14px]">timer</span>
                    {Math.max(2, Math.ceil((markdown ?? "").split(/\s+/).filter(Boolean).length / 180))} min read
                  </span>
                  {currentNavIdx >= 0 ? (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-medium text-slate-500">
                        Unit {currentNavIdx + 1} of {navItems.length}
                      </span>
                    </>
                  ) : null}
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-[1.2]">
                  {meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
                </h1>
                {meta?.frontmatter.description ? (
                  <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                    {meta.frontmatter.description}
                  </p>
                ) : null}
              </header>

              <article className="prose prose-slate w-full max-w-none! break-words">
                <style>{`
                  .prose > h1:first-of-type,
                  .prose h1:first-child,
                  .prose > h2:first-of-type,
                  .prose > h2:first-child {
                    display: none !important;
                  }
                  .prose > :first-child {
                    margin-top: 0 !important;
                    padding-top: 0 !important;
                  }
                `}</style>
                {children}
              </article>
            </div>
          ) : null}

          {activeTab === "exercise" ? (
            <LessonTabExerciseView
              lessonTitle={meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
              categorySlug={categorySlug}
              sectionLabel={sectionLabel}
              sidebarTitle={sidebarTitle || "Basic Level"}
              unitInfo={currentNavIdx >= 0 ? `Unit ${currentNavIdx + 1} of ${navItems.length}` : undefined}
              selectedItemId={activeTocId}
              onSelectItemId={setActiveTocId}
            />
          ) : null}

          {activeTab === "examples" ? (
            <LessonTabExamplesView
              lessonTitle={meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
              sectionLabel={sectionLabel}
              sidebarTitle={sidebarTitle || "Basic Level"}
              unitInfo={currentNavIdx >= 0 ? `Unit ${currentNavIdx + 1} of ${navItems.length}` : undefined}
              selectedItemId={activeTocId}
              onSelectItemId={setActiveTocId}
            />
          ) : null}

          {activeTab === "lab" ? (
            <LessonTabLabView
              lessonTitle={meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
              sectionLabel={sectionLabel}
              sidebarTitle={sidebarTitle || "Basic Level"}
              unitInfo={currentNavIdx >= 0 ? `Unit ${currentNavIdx + 1} of ${navItems.length}` : undefined}
            />
          ) : null}

          {activeTab === "lecture" ? (
            <div className="space-y-6">
              <header id="lecture-header" className="relative border-b border-slate-200/80 pb-6 mb-8 scroll-mt-24">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50/80 px-2.5 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200/60">
                    <span className="material-symbols-outlined text-[14px]">school</span>
                    {sectionLabel} • {sidebarTitle || "Basic Level"}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 border border-violet-200/60">
                    <span className="material-symbols-outlined text-[14px]">smart_display</span>
                    Video Lecture
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <span className="material-symbols-outlined text-[14px]">timer</span>
                    15 min watch
                  </span>
                  {currentNavIdx >= 0 ? (
                    <>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-medium text-slate-500">
                        Unit {currentNavIdx + 1} of {navItems.length}
                      </span>
                    </>
                  ) : null}
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-[1.2]">
                  {meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
                </h1>
                <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                  Watch accompanying visual explanations, walkthroughs, and step-by-step demonstrations.
                </p>
              </header>

              {video ? (
                <div id="lecture-player" className="scroll-mt-24">
                  <AcademyVideoCard
                    variant="lesson"
                    title={video.title}
                    youtubeId={video.youtubeId}
                    channelUrl={video.channelUrl}
                    thumbnailUrl={video.thumbnailUrl}
                    embedUrl={video.embedUrl}
                    watchUrl={video.watchUrl}
                  />
                </div>
              ) : (
                <div id="lecture-sync" className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-4 shadow-2xs scroll-mt-24">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <span className="material-symbols-outlined text-2xl">play_circle</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Video Lecture Synchronizing
                  </h3>
                  <p className="max-w-md mx-auto text-xs text-slate-600">
                    Video lessons for this unit are currently synchronizing with the YouTube data API. In the meantime, explore the Theory, Exercises, or the Interactive Lab.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("theory")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-2xs"
                  >
                    <span>Read Theory</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "quiz" ? (
            <LessonTabQuizView
              lessonTitle={meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
              sectionLabel={sectionLabel}
              sidebarTitle={sidebarTitle || "Basic Level"}
              unitInfo={currentNavIdx >= 0 ? `Unit ${currentNavIdx + 1} of ${navItems.length}` : undefined}
              selectedItemId={activeTocId}
              onSelectItemId={setActiveTocId}
            />
          ) : null}

          {/* Rich Next / Previous Lesson Progression Cards */}
          <div className="mt-16 grid grid-cols-1 gap-4 pt-10 border-t border-slate-200 sm:grid-cols-2">
            {prevNav ? (
              <Link
                href={prevNav.href}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-blue-300 hover:bg-blue-50/20 hover:shadow-sm"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-blue-600 transition-colors">
                  <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">
                    arrow_back
                  </span>
                  <span>Previous Lesson</span>
                </div>
                <div className="mt-2 font-semibold text-base text-slate-900 group-hover:text-blue-950 transition-colors line-clamp-1">
                  {prevNav.label}
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextNav ? (
              <Link
                href={nextNav.href}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-blue-300 hover:bg-blue-50/20 hover:shadow-sm sm:text-right"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 sm:justify-end">
                  <span>Next Lesson</span>
                  <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </div>
                <div className="mt-2 font-semibold text-base text-slate-900 group-hover:text-blue-950 transition-colors line-clamp-1">
                  {nextNav.label}
                </div>
              </Link>
            ) : null}
          </div>
        </div>
      </main>

      {/* Right Drawer Backdrop (Mobile only: transparent click catcher so reading area is never darkened or blurred) */}
      {rightTocOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/5 lg:hidden"
          onClick={() => setRightTocOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Right Drawer: Dynamic Table of Contents */}
      <aside
        className={`fixed lg:relative right-0 top-14 lg:top-0 z-50 lg:z-10 flex h-[calc(100vh-3.5rem)] lg:h-full flex-col border-l border-slate-200 bg-white transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
          rightTocOpen
            ? "translate-x-0 w-72 sm:w-80 shadow-xl lg:shadow-none"
            : "translate-x-full lg:translate-x-0 w-72 sm:w-80 lg:w-0 lg:border-l-0 shadow-none"
        }`}
        aria-label="Outline navigation drawer"
      >
        <div className="w-72 sm:w-80 h-full flex flex-col p-5 shrink-0">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-blue-600">
                toc
              </span>
              <div>
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 leading-none">
                  {activeTab === "theory"
                    ? "Theory Outline"
                    : activeTab === "examples"
                    ? "Examples Outline"
                    : activeTab === "exercise"
                    ? "Exercises Outline"
                    : activeTab === "lab"
                    ? "Lab Workspace Outline"
                    : activeTab === "lecture"
                    ? "Lecture Outline"
                    : "Quiz Outline"}
                </h5>
                <span className="text-[10px] text-blue-600 font-medium">
                  {READER_TABS.find((t) => t.id === activeTab)?.label} Mode • {currentToc.length} items
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRightTocOpen(false)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              aria-label="Close outline drawer"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>

          <nav className="flex-1 min-h-0 space-y-1 overflow-y-auto border-l-2 border-slate-100 pr-1">
            {currentToc.length === 0 ? (
              <div className="pl-3 text-xs text-slate-400">No outline items available</div>
            ) : (
              currentToc.map((item) => {
                const isActive = activeTocId === item.id;
                return (
                  <a
                    key={`${item.id}-${item.depth}`}
                    className={`block py-1.5 transition-all text-xs -ml-[2px] leading-snug rounded-r ${
                      item.depth === 2
                        ? "pl-3.5 pr-2 font-medium"
                        : "pl-6 pr-2 text-[11px]"
                    } ${
                      isActive
                        ? "border-l-2 border-blue-600 font-bold text-blue-950 bg-blue-50/70"
                        : "border-l-2 border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300"
                    }`}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setRightTocOpen(false);
                      }
                    }}
                  >
                    <span className="line-clamp-2">{item.text}</span>
                  </a>
                );
              })
            )}
          </nav>
        </div>
      </aside>
    </div>
  </div>
);
}
