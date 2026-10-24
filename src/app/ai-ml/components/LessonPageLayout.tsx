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
import LessonDiscussion from "./LessonDiscussion";

export type ReaderTheme = "paper" | "sepia" | "midnight";
export type ReaderFontSize = "compact" | "normal" | "large";

export type LessonReaderTab =
  | "theory"
  | "exercise"
  | "examples"
  | "lab"
  | "lecture"
  | "quiz";

export type ReaderTab = LessonReaderTab;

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

  const readTimeMinutes = useMemo(() => {
    const wordCount = (markdown ?? "").split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(wordCount / 180));
  }, [markdown]);

  const mainRef = useRef<HTMLElement>(null);
  const [leftNavOpen, setLeftNavOpen] = useState(false);
  const [theme, setTheme] = useState<ReaderTheme>("paper");
  const [fontSize, setFontSize] = useState<ReaderFontSize>("normal");
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [labCustomCode, setLabCustomCode] = useState<string | null>(null);
  const appearanceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onRunInLab = (e: Event) => {
      const customEvent = e as CustomEvent<{ code: string }>;
      if (customEvent.detail?.code) {
        setLabCustomCode(customEvent.detail.code);
        setActiveTab("lab");
        setTimeout(() => {
          document.getElementById("lab-editor")?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      }
    };
    window.addEventListener("aiml:run-in-lab", onRunInLab);
    return () => window.removeEventListener("aiml:run-in-lab", onRunInLab);
  }, []);

  useEffect(() => {
    if (!appearanceOpen) return;

    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (appearanceRef.current && !appearanceRef.current.contains(target)) {
        setAppearanceOpen(false);
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [appearanceOpen]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("aiml_reader_theme") as ReaderTheme;
      if (savedTheme === "paper" || savedTheme === "sepia" || savedTheme === "midnight") {
        setTheme(savedTheme);
      }
      const savedFont = localStorage.getItem("aiml_reader_font_size") as ReaderFontSize;
      if (savedFont === "compact" || savedFont === "normal" || savedFont === "large") {
        setFontSize(savedFont);
      }
      const savedCompleted = localStorage.getItem("aiml_completed_lessons");
      if (savedCompleted) {
        setCompletedMap(JSON.parse(savedCompleted));
      }
    } catch {}

    const handleProgressUpdate = () => {
      try {
        const savedCompleted = localStorage.getItem("aiml_completed_lessons");
        if (savedCompleted) {
          setCompletedMap(JSON.parse(savedCompleted));
        }
      } catch {}
    };
    window.addEventListener("aiml_lesson_progress_updated", handleProgressUpdate);
    return () => {
      window.removeEventListener("aiml_lesson_progress_updated", handleProgressUpdate);
    };
  }, []);

  const updateTheme = (newTheme: ReaderTheme) => {
    setTheme(newTheme);
    try {
      localStorage.setItem("aiml_reader_theme", newTheme);
    } catch {}
  };

  const updateFontSize = (newSize: ReaderFontSize) => {
    setFontSize(newSize);
    try {
      localStorage.setItem("aiml_reader_font_size", newSize);
    } catch {}
  };

  const isCurrentCompleted = !!(
    completedMap[currentTopicSlug] ||
    (typeof window !== "undefined" && completedMap[window.location.pathname])
  );

  const toggleCurrentLessonCompleted = () => {
    const lessonKey = currentTopicSlug;
    const nextCompleted = !isCurrentCompleted;
    const updated = { ...completedMap, [lessonKey]: nextCompleted };
    if (typeof window !== "undefined") {
      updated[window.location.pathname] = nextCompleted;
    }
    setCompletedMap(updated);
    try {
      localStorage.setItem("aiml_completed_lessons", JSON.stringify(updated));
      window.dispatchEvent(new Event("aiml_lesson_progress_updated"));
    } catch {}
  };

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

  const lessonDisplayTitle =
    meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug);

  const tabCounts = useMemo(() => {
    try {
      const ex = getExercisesForLesson(lessonDisplayTitle);
      const exTotal = (ex?.mcqs?.length ?? 0) + (ex?.conceptual?.length ?? 0);
      const egTotal = getExamplesForLesson(lessonDisplayTitle)?.length ?? 0;
      const qzTotal =
        getQuizForLesson(lessonDisplayTitle)?.length ?? 0;
      return {
        exercise: exTotal,
        examples: egTotal,
        quiz: qzTotal,
      };
    } catch {
      return { exercise: 0, examples: 0, quiz: 0 };
    }
  }, [lessonDisplayTitle]);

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
        setAppearanceOpen(false);
        setZenMode(false);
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
    <div
      className={`flex h-screen flex-col overflow-hidden reader-theme-${theme} ${
        theme === "sepia"
          ? "bg-[#fbf7ee] text-[#292524]"
          : theme === "midnight"
            ? "bg-[#0b0f19] text-[#f1f5f9]"
            : "bg-[#f7f9fb] text-slate-900"
      }`}
    >
      {/* Reader Top Header: Full-width across entire screen so items never squeeze or mix */}
      <header
        className={`sticky top-0 z-40 h-14 border-b backdrop-blur-md shrink-0 w-full transition-colors ${
          zenMode ? "hidden" : ""
        } ${
          theme === "sepia"
            ? "border-[#e5d8be] bg-[#fbf7ee]/95"
            : theme === "midnight"
              ? "border-[#1e293b] bg-[#0b0f19]/95 text-slate-200"
              : "border-slate-200 bg-white/95 text-slate-800"
        }`}
      >
        {/* Scroll Reading Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-slate-100/70 overflow-hidden pointer-events-none">
          <div
            className="h-full bg-gradient-to-r from-[#0F172A] via-[#00D2B4] to-[#00D2B4] transition-all duration-75 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
        <div className="relative flex h-full w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 shrink-0 z-10">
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
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all shadow-2xs shrink-0 cursor-pointer ${
                leftNavOpen
                  ? "border-slate-400 bg-slate-100 text-[#0F172A]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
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

          {/* Center Segmented Reader Tabs: Absolute Dead-Center (50% of viewport width) */}
          <nav
            className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/80 shrink-0 shadow-2xs z-10 pointer-events-auto"
            aria-label="Learning modes"
          >
            {READER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const count = tabCounts[tab.id as keyof typeof tabCounts];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-[#0F172A]"
                      : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[15px] ${
                      active ? "text-[#00D2B4]" : "text-slate-500"
                    }`}
                    style={
                      active ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                  >
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                  {count && count > 0 ? (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                        active
                          ? "bg-white/20 text-[#00D2B4]"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0 z-10">
            {/* Unified Reading Appearance Popover (Theme + Font Size) */}
            <div ref={appearanceRef} className="relative">
              <button
                type="button"
                onClick={() => setAppearanceOpen((v) => !v)}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                  appearanceOpen
                    ? "border-slate-400 bg-slate-100 text-[#0F172A]"
                    : theme === "midnight"
                      ? "border-[#1e293b] bg-[#111827] text-slate-200 hover:border-slate-500"
                      : theme === "sepia"
                        ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] hover:border-amber-400"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
                }`}
                title="Reading Display & Theme"
                aria-label="Reading appearance settings"
              >
                <span className="material-symbols-outlined text-[17px]">
                  {theme === "midnight"
                    ? "dark_mode"
                    : theme === "sepia"
                      ? "auto_stories"
                      : "palette"}
                </span>
              </button>

              {appearanceOpen ? (
                <div
                  onMouseDown={(e) => e.stopPropagation()}
                  className={`absolute right-0 top-full mt-1.5 z-50 w-52 rounded-xl border p-2.5 shadow-xl ${
                    theme === "midnight"
                      ? "border-[#1e293b] bg-[#111827] text-slate-200 shadow-black/60"
                      : theme === "sepia"
                        ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] shadow-amber-950/20"
                        : "border-slate-200 bg-white text-slate-800 shadow-slate-200/90"
                  }`}
                >
                  {/* Theme Section */}
                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Reading Theme
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 mb-3">
                    {(
                      [
                        { id: "paper", label: "Paper", icon: "light_mode", bg: "bg-white border-slate-200" },
                        { id: "sepia", label: "Sepia", icon: "auto_stories", bg: "bg-[#f5eedc] border-[#e5d8be]" },
                        { id: "midnight", label: "Dark", icon: "dark_mode", bg: "bg-[#090d16] text-white border-slate-700" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateTheme(item.id)}
                        className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${item.bg} ${
                          theme === item.id
                            ? "ring-2 ring-[#00D2B4] font-bold shadow-2xs"
                            : "opacity-75 hover:opacity-100"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px] mb-0.5">{item.icon}</span>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Font Size Section */}
                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    Text Scale
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: "compact", label: "Small" },
                        { id: "normal", label: "Default" },
                        { id: "large", label: "Large" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateFontSize(item.id)}
                        className={`py-1.5 rounded-md text-[11px] font-semibold text-center transition-all cursor-pointer ${
                          fontSize === item.id
                            ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* Focus Mode Section */}
                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    Focus Mode
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAppearanceOpen(false);
                      setZenMode(true);
                    }}
                    className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      theme === "midnight"
                        ? "bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : theme === "sepia"
                          ? "bg-[#eedcb4] text-amber-950 hover:bg-[#e6d0a4]"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-[#0F172A]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">center_focus_strong</span>
                    <span>Enter Zen Mode</span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Zen Focus Mode Button */}
            <button
              type="button"
              onClick={() => setZenMode(true)}
              title="Zen Focus Mode (Distraction-Free)"
              aria-label="Zen Focus Mode"
              className={`hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs shrink-0 cursor-pointer ${
                theme === "midnight"
                  ? "border-[#1e293b] bg-[#111827] text-slate-300 hover:border-slate-500 hover:text-white"
                  : theme === "sepia"
                    ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] hover:border-amber-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">
                center_focus_strong
              </span>
            </button>

            {/* Python Sandbox Quick Action (Compact Icon) */}
            <Link
              href="/practice"
              title="Open Python Sandbox"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50 transition-all shadow-2xs shrink-0"
            >
              <span className="material-symbols-outlined text-[17px] text-[#00D2B4]">
                code
              </span>
            </Link>

            {/* Table of Contents Outline Button (Compact Icon + Badge) */}
            <button
              type="button"
              onClick={() => setRightTocOpen((v) => !v)}
              className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                rightTocOpen
                  ? "border-slate-400 bg-slate-100 text-[#0F172A]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
              }`}
              title={rightTocOpen ? "Close Outline" : "Open Page Outline"}
              aria-label={
                rightTocOpen ? "Close outline drawer" : "Open page outline"
              }
            >
              <span className="material-symbols-outlined text-[17px] text-slate-600">
                toc
              </span>
              {currentToc.length > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0F172A] px-1 text-[9px] font-bold text-[#00D2B4] shadow-2xs">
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
            const count = tabCounts[tab.id as keyof typeof tabCounts];
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#0F172A] text-white border border-[#0F172A] shadow-2xs font-bold"
                    : "text-slate-600 hover:text-[#0F172A] bg-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[15px] ${
                    active ? "text-[#00D2B4]" : ""
                  }`}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                {count && count > 0 ? (
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      active
                        ? "bg-white/20 text-[#00D2B4]"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                ) : null}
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
          className={`fixed lg:relative left-0 top-14 lg:top-0 z-50 lg:z-10 flex h-[calc(100vh-3.5rem)] lg:h-full flex-col justify-between border-r transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
            zenMode ? "hidden!" : ""
          } ${
            theme === "sepia"
              ? "border-[#e5d8be] bg-[#fbf7ee]"
              : theme === "midnight"
                ? "border-[#1e293b] bg-[#0b0f19] text-slate-200"
                : "border-slate-200 bg-white"
          } ${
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
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base">
                  arrow_back
                </span>
                <span>{backLabel}</span>
              </Link>
              <button
                type="button"
                onClick={() => updateLeftNavOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Close lessons drawer"
                title="Collapse sidebar"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
            </div>

            {currentNavIdx >= 0 ? (
              <div className="mx-5 mb-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
                <span>Unit {currentNavIdx + 1} of {navItems.length}</span>
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="material-symbols-outlined text-[13px] text-[#00D2B4]">timer</span>
                  ~{readTimeMinutes} min read
                </span>
              </div>
            ) : null}

            <nav className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 pb-6">
              {navItems.map((item, idx) => {
                const active = !!item.active;
                const numStr = String(idx + 1).padStart(2, "0");
                const itemSlug = item.href.split("/").pop() || "";
                const isItemCompleted = !!(completedMap[itemSlug] || completedMap[item.href]);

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
                        ? "bg-slate-100/90 text-[#0F172A] font-bold border-l-[3px] border-[#00D2B4]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#0F172A] hover:pl-5"
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0 flex-1">
                      {isItemCompleted ? (
                        <span className="material-symbols-outlined text-[15px] font-bold text-emerald-600 shrink-0 self-center">
                          check_circle
                        </span>
                      ) : (
                        <span
                          className={`text-xs font-mono shrink-0 ${
                            active
                              ? "font-bold text-[#00D2B4]"
                              : "text-slate-400 group-hover:text-[#0F172A] transition-colors"
                          }`}
                        >
                          {numStr}
                        </span>
                      )}
                      <span
                        className={`text-xs sm:text-[13px] leading-snug ${
                          active
                            ? "font-bold text-[#0F172A]"
                            : "font-normal text-slate-700 group-hover:text-[#0F172A] transition-colors"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    {isItemCompleted ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                        Done
                      </span>
                    ) : (
                      <span
                        className={`material-symbols-outlined text-[15px] shrink-0 ml-2 transition-transform ${
                          active
                            ? "text-[#00D2B4]"
                            : "text-slate-300 group-hover:text-[#0F172A] group-hover:translate-x-1"
                        }`}
                      >
                        arrow_forward
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Focus Reading Container */}
        <main
          ref={mainRef}
          className={`relative min-h-0 min-w-0 flex-1 overflow-y-auto reader-font-${fontSize} ${
            theme === "sepia"
              ? "bg-[#fbf7ee]"
              : theme === "midnight"
                ? "bg-[#090d16]"
                : academy
                  ? "bg-[#f7f9fb]"
                  : "bg-white"
          }`}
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
                <h1 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.2]">
                  {meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
                </h1>
                {meta?.frontmatter.description ? (
                  <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                    {meta.frontmatter.description}
                  </p>
                ) : null}

                <div className="reader-byline mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-slate-400">timer</span>
                    <span>{readTimeMinutes} min read</span>
                  </span>
                  {currentNavIdx >= 0 ? (
                    <>
                      <span className="byline-sep text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[15px] text-slate-400">bookmark</span>
                        <span>Unit {currentNavIdx + 1} of {navItems.length}</span>
                      </span>
                    </>
                  ) : null}
                  <span className="byline-sep text-slate-300">•</span>
                  <a
                    href="#lesson-discussion"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(new CustomEvent("aiml:open-discussion"));
                      }
                    }}
                    className="byline-comments inline-flex items-center gap-1.5 text-slate-700 hover:text-[#0F172A] hover:underline transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">forum</span>
                    <span>Theory Discussion</span>
                  </a>
                </div>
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
              customCode={labCustomCode}
            />
          ) : null}

          {activeTab === "lecture" ? (
            <div className="space-y-6">
              <header id="lecture-header" className="relative border-b border-slate-200/80 pb-6 mb-8 scroll-mt-24">
                <h1 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0F172A] tracking-tight leading-[1.2]">
                  {meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
                </h1>
                <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                  Watch accompanying visual explanations, walkthroughs, and step-by-step demonstrations.
                </p>

                <div className="reader-byline mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[15px] text-slate-400">timer</span>
                    <span>15 min watch</span>
                  </span>
                  {currentNavIdx >= 0 ? (
                    <>
                      <span className="byline-sep text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[15px] text-slate-400">bookmark</span>
                        <span>Unit {currentNavIdx + 1} of {navItems.length}</span>
                      </span>
                    </>
                  ) : null}
                  <span className="byline-sep text-slate-300">•</span>
                  <a
                    href="#lesson-discussion"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(new CustomEvent("aiml:open-discussion"));
                      }
                    }}
                    className="byline-comments inline-flex items-center gap-1.5 text-slate-700 hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">forum</span>
                    <span>Lecture Discussion</span>
                  </a>
                </div>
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
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-[#00D2B4]">
                    <span className="material-symbols-outlined text-2xl">play_circle</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    Video Lecture Synchronizing
                  </h3>
                  <p className="max-w-md mx-auto text-xs text-slate-600">
                    Video lessons for this unit are currently synchronizing with the YouTube data API. In the meantime, explore the Theory, Exercises, or the Interactive Lab.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("theory")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E293B] border border-[#0F172A] transition-all shadow-2xs"
                  >
                    <span>Read Theory</span>
                    <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">arrow_forward</span>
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

          {/* Discussion & Community Comments Section (Dynamically Scoped per Active Tab) */}
          <div className="mt-10">
            <LessonDiscussion
              key={`${sectionSlug}_${categorySlug}_${currentTopicSlug}_${activeTab}`}
              lessonKey={`${sectionSlug}_${categorySlug}_${currentTopicSlug}_${activeTab}`}
              lessonTitle={meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug)}
              activeTab={activeTab}
              tabLabel={READER_TABS.find((t) => t.id === activeTab)?.label}
              theme={theme}
            />
          </div>

          {/* Rich Next / Previous Lesson Progression Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 pt-8 border-t border-slate-200 sm:grid-cols-2">
            {prevNav ? (
              <Link
                href={prevNav.href}
                className="group reader-nav-card flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-300 hover:shadow-md"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-[#00D2B4] transition-colors">
                  <span className="material-symbols-outlined text-sm transition-transform group-hover:-translate-x-1">
                    arrow_back
                  </span>
                  <span>Previous Lesson</span>
                </div>
                <div className="mt-2 font-semibold text-base text-slate-900 group-hover:text-[#0F172A] transition-colors line-clamp-1">
                  {prevNav.label}
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextNav ? (
              <Link
                href={nextNav.href}
                className="group reader-nav-card flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-slate-300 hover:shadow-md sm:text-right"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 group-hover:text-[#00D2B4] transition-colors sm:justify-end">
                  <span>Next Lesson</span>
                  <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </div>
                <div className="mt-2 font-semibold text-base text-slate-900 group-hover:text-[#0F172A] transition-colors line-clamp-1">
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
        className={`fixed lg:relative right-0 top-14 lg:top-0 z-50 lg:z-10 flex h-[calc(100vh-3.5rem)] lg:h-full flex-col border-l transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
          zenMode ? "hidden!" : ""
        } ${
          theme === "sepia"
            ? "border-[#e5d8be] bg-[#fbf7ee]"
            : theme === "midnight"
              ? "border-[#1e293b] bg-[#0b0f19] text-slate-200"
              : "border-slate-200 bg-white"
        } ${
          rightTocOpen
            ? "translate-x-0 w-72 sm:w-80 shadow-xl lg:shadow-none"
            : "translate-x-full lg:translate-x-0 w-72 sm:w-80 lg:w-0 lg:border-l-0 shadow-none"
        }`}
        aria-label="Outline navigation drawer"
      >
        <div className="w-72 sm:w-80 h-full flex flex-col p-5 shrink-0">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-[#00D2B4]">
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
                <span className="text-[10px] text-slate-500 font-medium">
                  {READER_TABS.find((t) => t.id === activeTab)?.label} Mode • {currentToc.length} items • ~{readTimeMinutes} min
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
                        ? "border-l-2 border-[#00D2B4] font-bold text-[#0F172A] bg-slate-100/80"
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

          {/* Quick-action to Lesson Discussion */}
          <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 shrink-0">
            <a
              href="#lesson-discussion"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("aiml:open-discussion"));
                  if (window.innerWidth < 1024) {
                    setRightTocOpen(false);
                  }
                }
              }}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-[#0F172A] border border-slate-200 transition-colors text-xs font-semibold cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">forum</span>
                <span>
                  {READER_TABS.find((t) => t.id === activeTab)?.label ?? "Lesson"} Discussion
                </span>
              </div>
              <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
            </a>
          </div>
        </div>
      </aside>

      {/* Floating Zen Focus Mode Exit Pill */}
      {zenMode ? (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZenMode(false)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-[#0F172A]/90 text-white px-4 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-md hover:bg-[#0F172A] hover:scale-105 transition-all cursor-pointer"
            title="Exit Zen Focus Mode (or press Esc)"
          >
            <span className="material-symbols-outlined text-[16px] text-[#00D2B4]">fullscreen_exit</span>
            <span>Exit Zen Mode (Esc)</span>
          </button>
        </div>
      ) : null}
    </div>
  </div>
);
}
