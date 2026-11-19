"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import katex from "katex";
import { renderMathLabel } from "@/lib/renderMathLabel";
import logo from "@/app/logo.png";
import AcademyTextbookPanel from "./AcademyTextbookPanel";
import AcademyVideoCard from "./AcademyVideoCard";
import LessonDiscussion from "@/app/ai-ml/components/LessonDiscussion";
import ExerciseQuestionList from "./ExerciseQuestionList";
import AcademyLessonMarkdownClient from "./AcademyLessonMarkdownClient";
import SubtopicBottomNav from "./SubtopicBottomNav";
import { splitMarkdownSubtopics, type SubtopicSection } from "@/lib/content/academySubtopics";
import { slugifyHeading } from "@/lib/slugifyHeading";
import type { AcademyTopicMeta } from "@/lib/content/academy";
import type { ExerciseQuestion } from "./exerciseQuestions";
import { questionPartId } from "./exerciseQuestions";
import type { AcademyWorkedExample } from "@/lib/content/academyUnitContent";
import { StemLabRenderer } from "@/components/lab/stem/StemLabRegistry";
import { useTheme } from "@/components/theme/ThemeProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export type ReaderTheme = "paper" | "sepia" | "midnight";
export type ReaderFontSize = "compact" | "normal" | "large";
export type AcademyReaderTab = "explanation" | "theory" | "exercise" | "examples" | "lab" | "lecture" | "textbook";

type TocItem = {
  depth: number;
  id: string;
  text: string;
  children?: TocItem[];
};

function flattenToc(items: TocItem[]): TocItem[] {
  return items.flatMap((item) => [
    item,
    ...(item.children ? flattenToc(item.children) : []),
  ]);
}

type SideNavItem = {
  label: string;
  href: string;
  active?: boolean;
  indent?: boolean;
};

function ComingSoonCard({
  icon,
  title,
  onReadTheory,
  children,
}: {
  icon: string;
  title: string;
  onReadTheory: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-2xs">
      <span className="material-symbols-outlined text-3xl text-slate-400">{icon}</span>
      <h3 className="font-bold text-[#0F172A] text-base">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">{children}</p>
      <button
        type="button"
        onClick={onReadTheory}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-700"
      >
        <span className="material-symbols-outlined text-base">menu_book</span>
        Read the Theory
      </button>
    </div>
  );
}

const renderNavLabel = renderMathLabel;

function titleFromSlug(slug: string) {
  const ex = slug.match(/^exercise-(\d+)-(\d+)$/i);
  if (ex) return `Exercise ${ex[1]}.${ex[2]}`;

  const rev = slug.match(/^review-exercise-(\d+)$/i);
  if (rev) return `Review Exercise ${rev[1]}`;

  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function subjectDisplayName(subject: string) {
  const names: Record<string, string> = {
    math: "Mathematics",
    physics: "Physics",
    chemistry: "Chemistry",
    biology: "Biology",
    computer: "Computer Science",
  };
  return names[subject.toLowerCase()] ?? titleFromSlug(subject);
}

function normalizeExerciseTitle(title: string) {
  const m = title.match(/^\s*exercise\s+(\d+)\s*[-\s]\s*(\d+)\s*$/i);
  if (!m) return title;
  return `Exercise ${m[1]}.${m[2]}`;
}

function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split("\n");
  const toc: TocItem[] = [];
  const seen = new Map<string, number>();

  for (const line of lines) {
    const m = /^(#{1,3})\s+(.+?)\s*$/.exec(line);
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

type LessonVideoProp = {
  title: string;
  youtubeId?: string | null;
  channelUrl?: string | null;
  thumbnailUrl?: string | null;
  embedUrl?: string | null;
  watchUrl?: string | null;
};

type Props = {
  grade: string;
  subject: string;
  categorySlug: string;
  topicsInCategory: AcademyTopicMeta[];
  currentTopicSlug: string;
  meta?: AcademyTopicMeta;
  headerTitle?: string;
  headerDescription?: string;
  markdown: string;
  explanationMarkdown?: string | null;
  initialTab?: AcademyReaderTab;
  exerciseQuestions?: ExerciseQuestion[] | null;
  exerciseMarkdown?: string | null;
  exerciseSlug?: string | null;
  examples?: AcademyWorkedExample[];
  tocItems?: TocItem[];
  sideNavTitle?: string;
  sideNavItems?: SideNavItem[];
  backHref?: string;
  backLabel?: string;
  footerNav?: React.ReactNode;
  video?: LessonVideoProp | null;
  textbookMarkdown?: string | null;
  subtopics?: SubtopicSection[];
  children?: React.ReactNode;
  /** Overrides the default `/academy/{grade}/{subject}` subject URL. */
  baseHref?: string;
  /** Overrides the grade shown in the breadcrumb and back label. */
  gradeLabel?: string;
};

let cachedAcademyLeftNavOpen = false;

export default function AcademyLessonPageLayout({
  grade,
  subject,
  categorySlug,
  topicsInCategory,
  currentTopicSlug,
  meta,
  headerTitle,
  headerDescription,
  markdown,
  explanationMarkdown,
  initialTab = "theory",
  exerciseQuestions,
  exerciseMarkdown,
  exerciseSlug,
  examples = [],
  tocItems,
  sideNavTitle,
  sideNavItems,
  backHref,
  backLabel: propBackLabel,
  footerNav,
  video,
  textbookMarkdown,
  subtopics: propSubtopics,
  children,
  baseHref = `/academy/${grade}/${subject}`,
  gradeLabel = grade,
}: Props) {
  const searchParams = useSearchParams();
  const { resolvedTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AcademyReaderTab>(() => {
    const tabParam = searchParams.get("tab");
    if (
      tabParam &&
      [
        "theory",
        "explanation",
        "exercise",
        "examples",
        "lab",
        "lecture",
        "textbook",
      ].includes(tabParam)
    ) {
      return tabParam as AcademyReaderTab;
    }
    return initialTab;
  });
  const [theme, setTheme] = useState<ReaderTheme>(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("academy_reader_theme") as ReaderTheme;
      if (savedTheme === "sepia" || savedTheme === "midnight" || savedTheme === "paper") {
        return savedTheme;
      }
    }
    return "paper";
  });

  // Keep reader theme synced with site theme unless sepia
  useEffect(() => {
    if (resolvedTheme === "dark") {
      setTheme((prev) => (prev === "sepia" ? "sepia" : "midnight"));
    } else if (resolvedTheme === "light") {
      setTheme((prev) => (prev === "sepia" ? "sepia" : "paper"));
    }
  }, [resolvedTheme]);

  // Sync tab with URL query parameter (?tab=lecture, etc.) or hash
  useEffect(() => {
    const tabParam =
      searchParams.get("tab") ||
      (typeof window !== "undefined" && window.location.hash
        ? window.location.hash.replace("#", "")
        : null);
    if (
      tabParam &&
      [
        "theory",
        "explanation",
        "exercise",
        "examples",
        "lab",
        "lecture",
        "textbook",
      ].includes(tabParam)
    ) {
      setActiveTab(tabParam as AcademyReaderTab);
    }

    const qParam = searchParams.get("q");
    if (qParam && exerciseQuestions && exerciseQuestions.length > 0) {
      const qNum = parseInt(qParam, 10);
      const found = exerciseQuestions.find((q) => q.number === qNum);
      if (found) {
        setExerciseScope("all");
        setActiveExerciseQuestionNum(found.number);
        setActiveExercisePartLabel(found.parts?.[0]?.label ?? null);
        setExpandedQuestionsMap((prev) => ({ ...prev, [found.number]: true }));
      }
    }
  }, [searchParams, exerciseQuestions]);

  const [fontSize, setFontSize] = useState<ReaderFontSize>("normal");
  const [leftNavOpen, setLeftNavOpen] = useState<boolean>(() => cachedAcademyLeftNavOpen);
  const [rightTocOpen, setRightTocOpen] = useState(false);
  const [textbookOpen, setTextbookOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [scrollProgress, setScrollProgress] = useState(0);

  // Active Question and Part for the In-Tab Exercise Solver
  const [activeExerciseQuestionNum, setActiveExerciseQuestionNum] = useState<number>(
    () => {
      const qParam = searchParams.get("q");
      if (qParam) {
        const num = parseInt(qParam, 10);
        if (!isNaN(num)) return num;
      }
      return exerciseQuestions?.[0]?.number ?? 1;
    },
  );
  const [activeExercisePartLabel, setActiveExercisePartLabel] = useState<string | null>(
    () => {
      const qParam = searchParams.get("q");
      if (qParam && exerciseQuestions) {
        const num = parseInt(qParam, 10);
        const found = exerciseQuestions.find((q) => q.number === num);
        if (found) return found.parts?.[0]?.label ?? null;
      }
      return exerciseQuestions?.[0]?.parts?.[0]?.label ?? null;
    },
  );
  const [expandedQuestionsMap, setExpandedQuestionsMap] = useState<Record<number, boolean>>(() => {
    const qParam = searchParams.get("q");
    if (qParam) {
      const num = parseInt(qParam, 10);
      if (!isNaN(num)) return { [num]: true };
    }
    return { 1: true };
  });

  const toggleQuestionExpanded = (qNum: number) => {
    setExpandedQuestionsMap((prev) => ({
      ...prev,
      [qNum]: !prev[qNum],
    }));
  };

  const handleSelectExerciseQuestion = (qNum: number, pLabel: string | null) => {
    setActiveExerciseQuestionNum(qNum);
    setActiveExercisePartLabel(pLabel);
    setExpandedQuestionsMap((prev) => ({
      ...prev,
      [qNum]: true,
    }));
    // If the question is outside the active subtopic questions, switch to full exercise view
    if (exerciseScope === "subtopic") {
      const isCurrentInSubtopic = activeSubtopicQuestions.some((q) => q.number === qNum);
      if (!isCurrentInSubtopic) {
        setExerciseScope("all");
      }
    }
    if (activeTab !== "exercise") {
      setActiveTab("exercise");
    }
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const updateLeftNavOpen = (value: boolean | ((prev: boolean) => boolean)) => {
    setLeftNavOpen((prev) => {
      const next = typeof value === "function" ? value(prev) : value;
      cachedAcademyLeftNavOpen = next;
      try {
        localStorage.setItem("academy_left_nav_open", String(next));
      } catch {}
      return next;
    });
  };

  const mainRef = useRef<HTMLElement>(null);
  const appearanceRef = useRef<HTMLDivElement>(null);

  const displayTitle = normalizeExerciseTitle(
    headerTitle ?? meta?.frontmatter.title ?? titleFromSlug(currentTopicSlug),
  );

  // Split markdown into bite-sized subtopics with question and example mapping
  const subtopics: SubtopicSection[] = useMemo(() => {
    if (propSubtopics && propSubtopics.length > 0) return propSubtopics;
    return splitMarkdownSubtopics(
      markdown ?? "",
      exerciseQuestions,
      examples,
      subject,
      explanationMarkdown,
    );
  }, [propSubtopics, markdown, exerciseQuestions, examples, subject, explanationMarkdown]);

  const [activeSubtopicIndex, setActiveSubtopicIndex] = useState(0);
  const [subtopicsDropdownOpen, setSubtopicsDropdownOpen] = useState(true);
  const [exerciseScope, setExerciseScope] = useState<"subtopic" | "all">(() => {
    if (searchParams.get("q")) return "all";
    return "subtopic";
  });
  const [exampleScope, setExampleScope] = useState<"subtopic" | "all">("subtopic");

  useEffect(() => {
    const subParam = searchParams.get("subtopic");
    if (subParam !== null) {
      const idx = parseInt(subParam, 10);
      if (!isNaN(idx) && idx >= 0 && idx < subtopics.length) {
        setActiveSubtopicIndex(idx);
        setSubtopicsDropdownOpen(true);
        return;
      }
    }
    setActiveSubtopicIndex(0);
    setSubtopicsDropdownOpen(true);
  }, [currentTopicSlug, subtopics.length, searchParams]);

  const handleSelectSubtopic = (index: number) => {
    setActiveSubtopicIndex(index);
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const currentSubtopic = subtopics[activeSubtopicIndex] ?? subtopics[0];

  const activeSubtopicQuestions = useMemo(() => {
    if (!exerciseQuestions || exerciseQuestions.length === 0) return [];
    if (exerciseScope === "all") return exerciseQuestions;
    if (!currentSubtopic || currentSubtopic.questionNumbers.length === 0) {
      return exerciseQuestions;
    }
    const filtered = exerciseQuestions.filter((q) =>
      currentSubtopic.questionNumbers.includes(q.number),
    );
    return filtered.length > 0 ? filtered : exerciseQuestions;
  }, [currentSubtopic, exerciseQuestions, exerciseScope]);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam) {
      setExerciseScope("all");
      return;
    }
    setExerciseScope("subtopic");
    setExampleScope("subtopic");
    if (activeSubtopicQuestions && activeSubtopicQuestions.length > 0) {
      const firstQ = activeSubtopicQuestions[0];
      setActiveExerciseQuestionNum(firstQ.number);
      setActiveExercisePartLabel(firstQ.parts?.[0]?.label ?? null);
      setExpandedQuestionsMap({ [firstQ.number]: true });
    }
  }, [activeSubtopicIndex, currentTopicSlug, searchParams]);

  const activeSubtopicExamples = useMemo(() => {
    if (!examples || examples.length === 0) return [];
    if (exampleScope === "all") return examples;
    if (!currentSubtopic || currentSubtopic.exampleIds.length === 0) {
      return examples;
    }
    const filtered = examples.filter((ex) =>
      currentSubtopic.exampleIds.includes(ex.id),
    );
    return filtered.length > 0 ? filtered : examples;
  }, [currentSubtopic, examples, exampleScope]);

  const hasLab = Boolean(currentSubtopic?.interactiveLabId);

  const readTimeMinutes = useMemo(() => {
    if (subtopics.length > 1 && currentSubtopic) {
      return currentSubtopic.readTimeMinutes;
    }
    const wordCount = (markdown ?? "").split(/\s+/).filter(Boolean).length;
    return Math.max(2, Math.ceil(wordCount / 180));
  }, [markdown, subtopics, currentSubtopic]);

  // Clean Editorial: Strip leading subtopic heading line from body markdown since header h1 displays it
  const subtopicTheoryMarkdown = useMemo(() => {
    if (!currentSubtopic) return markdown || "";
    const content = (currentSubtopic.content || "").trim();
    return content.replace(/^#{1,4}\s+[^\n]+\n*/, "").trim();
  }, [currentSubtopic, markdown]);

  const subtopicExplanationMarkdown = useMemo(() => {
    const raw = (currentSubtopic?.explanationContent || explanationMarkdown || "").trim();
    if (!raw) return "";
    return raw.replace(/^#{1,4}\s+[^\n]+\n*/, "").trim();
  }, [currentSubtopic, explanationMarkdown]);

  // Build Dynamic TOC based on activeTab
  const currentToc = useMemo((): TocItem[] => {
    if (activeTab === "theory") {
      if (subtopics.length > 1 && currentSubtopic) {
        return extractToc(currentSubtopic.content);
      }
      return tocItems && tocItems.length > 0 ? tocItems : extractToc(markdown);
    }

    if (activeTab === "explanation") {
      const expl = currentSubtopic?.explanationContent || explanationMarkdown;
      return expl ? extractToc(expl) : [];
    }

    if (activeTab === "exercise") {
      const qList = exerciseScope === "all" ? exerciseQuestions : activeSubtopicQuestions;
      if (qList && qList.length > 0) {
        return qList.map((q) => ({
          depth: 2,
          id: `question-${q.number}`,
          text: `Question ${q.number}: ${q.statement.slice(0, 36)}`,
          children:
            q.parts && q.parts.length > 0
              ? q.parts.map((p) => ({
                  depth: 3,
                  id: questionPartId(q.number, p.label),
                  text: `(${p.label})`,
                }))
              : undefined,
        }));
      }
      if (exerciseMarkdown) {
        return extractToc(exerciseMarkdown);
      }
      return [];
    }

    if (activeTab === "examples") {
      const exList = activeSubtopicExamples;
      if (exList && exList.length > 0) {
        return exList.map((ex) => ({
          depth: 2,
          id: ex.id,
          text: ex.title,
        }));
      }
      return [];
    }

    if (activeTab === "lab") {
      return [{ depth: 2, id: "simulation-lab", text: "Interactive STEM Simulation" }];
    }

    if (activeTab === "lecture") {
      return [{ depth: 2, id: "lecture-player", text: "Video Walkthrough" }];
    }

    if (activeTab === "textbook" && textbookMarkdown) {
      return extractToc(textbookMarkdown);
    }

    return [];
  }, [
    activeTab,
    markdown,
    explanationMarkdown,
    exerciseScope,
    exerciseQuestions,
    activeSubtopicQuestions,
    exerciseMarkdown,
    activeSubtopicExamples,
    tocItems,
    textbookMarkdown,
    subtopics,
    currentSubtopic,
  ]);

  const [activeTocId, setActiveTocId] = useState<string | null>(
    () => currentToc[0]?.id ?? null,
  );

  useEffect(() => {
    setActiveTocId(currentToc[0]?.id ?? null);
  }, [activeTab, currentToc]);

  // Sidebar curriculum topics (filtering out redundant standalone exercise files when their theory counterpart exists)
  const effectiveSideNavItems: SideNavItem[] = useMemo(() => {
    if (sideNavItems && sideNavItems.length > 0) return sideNavItems;

    const isExerciseSlug = (slug: string) =>
      slug.startsWith("exercise-") ||
      slug.startsWith("exercise") ||
      slug.startsWith("review-exercise") ||
      slug.startsWith("questions-");

    const hasTheoryTopics = topicsInCategory.some(
      (t) =>
        !isExerciseSlug(t.slug) &&
        t.slug !== "explanation" &&
        !t.slug.endsWith("-explanation") &&
        !t.slug.startsWith("explanation-") &&
        t.slug !== "textbook" &&
        !t.slug.endsWith("-textbook") &&
        (t.frontmatter as any)?.hidden !== true
    );

    const sorted = [...topicsInCategory].sort((a, b) => {
      const aOrder = a.frontmatter.order;
      const bOrder = b.frontmatter.order;
      if (typeof aOrder === "number" || typeof bOrder === "number") {
        return (aOrder ?? 1e9) - (bOrder ?? 1e9);
      }
      const aTitle = a.frontmatter.title || a.slug;
      const bTitle = b.frontmatter.title || b.slug;
      return aTitle.localeCompare(bTitle);
    });

    // Filter out auxiliary explanation/hidden items and redundant exercises
    const filtered = sorted.filter((t) => {
      if (
        t.slug === "explanation" ||
        t.slug.endsWith("-explanation") ||
        t.slug.startsWith("explanation-") ||
        t.slug === "textbook" ||
        t.slug.endsWith("-textbook") ||
        (t.frontmatter as any)?.hidden === true
      ) {
        return false;
      }

      // If the module has theory lessons, keep the sidebar dedicated to theory lessons;
      // exercises are accessed through the top "Exercises" tab like Chapter 1.
      if (hasTheoryTopics && isExerciseSlug(t.slug)) {
        return false;
      }

      return true;
    });

    return filtered.map((t) => ({
      label: t.frontmatter.title ?? t.slug,
      href: `${baseHref}/${categorySlug}/${t.slug}`,
      active: t.slug === currentTopicSlug,
    }));
  }, [sideNavItems, topicsInCategory, baseHref, categorySlug, currentTopicSlug]);

  const currentNavIdx = effectiveSideNavItems.findIndex((t) => t.active);
  const prevNav = currentNavIdx > 0 ? effectiveSideNavItems[currentNavIdx - 1] : undefined;
  const nextNav =
    currentNavIdx >= 0 && currentNavIdx < effectiveSideNavItems.length - 1
      ? effectiveSideNavItems[currentNavIdx + 1]
      : undefined;

  const subjectIndexHref = baseHref;

  // Restore saved preferences
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("academy_reader_theme") as ReaderTheme;
      if (savedTheme === "sepia") {
        setTheme("sepia");
      } else if (resolvedTheme === "dark") {
        setTheme("midnight");
      } else if (savedTheme === "midnight") {
        setTheme("midnight");
      } else {
        setTheme("paper");
      }
      const savedFont = localStorage.getItem("academy_reader_font_size") as ReaderFontSize;
      if (savedFont === "compact" || savedFont === "normal" || savedFont === "large") {
        setFontSize(savedFont);
      }
      const savedCompleted = localStorage.getItem("academy_completed_lessons");
      if (savedCompleted) {
        setCompletedMap(JSON.parse(savedCompleted));
      }
      const savedNav = localStorage.getItem("academy_left_nav_open");
      if (savedNav !== null) {
        const val = savedNav === "true";
        cachedAcademyLeftNavOpen = val;
        setLeftNavOpen(val);
      } else if (window.innerWidth < 1024) {
        cachedAcademyLeftNavOpen = false;
        setLeftNavOpen(false);
      }
    } catch {}
  }, []);

  const updateTheme = (newTheme: ReaderTheme) => {
    setTheme(newTheme);
    try {
      localStorage.setItem("academy_reader_theme", newTheme);
    } catch {}
  };

  const updateFontSize = (newSize: ReaderFontSize) => {
    setFontSize(newSize);
    try {
      localStorage.setItem("academy_reader_font_size", newSize);
    } catch {}
  };

  // Close appearance popup on outside click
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

  // Track scroll progress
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

  // Keyboard escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        updateLeftNavOpen(false);
        setRightTocOpen(false);
        setAppearanceOpen(false);
        setZenMode(false);
        setTextbookOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // TOC active intersection tracking
  useEffect(() => {
    if (currentToc.length === 0) return;

    const flatToc = flattenToc(currentToc);
    const depthById = new Map(flatToc.map((t) => [t.id, t.depth]));
    const els = flatToc
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => !!el);
    if (els.length === 0) return;

    const scrollRoot = mainRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;

        const withTop = visible
          .map((e) => ({
            id: (e.target as HTMLElement).id,
            top: e.boundingClientRect.top,
            depth: depthById.get((e.target as HTMLElement).id) ?? 0,
          }))
          .filter((e) => !!e.id);
        if (withTop.length === 0) return;

        const below = withTop
          .filter((e) => e.top >= 0)
          .sort((a, b) => b.depth - a.depth || a.top - b.top);
        const best =
          below[0] ??
          withTop.sort((a, b) => b.depth - a.depth || b.top - a.top)[0] ??
          null;
        if (best?.id) setActiveTocId(best.id);
      },
      {
        root: scrollRoot,
        threshold: [0],
        rootMargin: "0px 0px -70% 0px",
      },
    );

    for (const el of els) observer.observe(el);

    return () => observer.disconnect();
  }, [currentToc, activeTab]);

  const scrollToSection = (id: string) => {
    setActiveTocId(id);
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
  };

  const effectiveBackLabel =
    propBackLabel?.trim() ||
    sideNavTitle?.trim() ||
    `${subjectDisplayName(subject)} (${gradeLabel})`;
  const effectiveBackHref = backHref || subjectIndexHref;

  const hasExercises = (exerciseQuestions && exerciseQuestions.length > 0) || !!exerciseMarkdown;
  const hasExamples = examples && examples.length > 0;

  const tabs: Array<{
    id: AcademyReaderTab;
    label: string;
    icon: string;
    count?: number;
  }> = [
    { id: "theory", label: "Theory", icon: "menu_book" },
    { id: "explanation", label: "Explanation", icon: "psychology" },
    {
      id: "textbook" as AcademyReaderTab,
      label: "Book Pages",
      icon: "auto_stories",
    },
    ...(hasExercises
      ? [
          {
            id: "exercise" as AcademyReaderTab,
            label: "Exercises",
            icon: "edit_note",
            count:
              exerciseScope === "subtopic" &&
              currentSubtopic &&
              currentSubtopic.questionNumbers.length > 0
                ? currentSubtopic.questionNumbers.length
                : exerciseQuestions?.length,
          },
        ]
      : []),
    ...(hasExamples
      ? [
          {
            id: "examples" as AcademyReaderTab,
            label: "Examples",
            icon: "lightbulb",
            count:
              exampleScope === "subtopic" &&
              currentSubtopic &&
              currentSubtopic.exampleIds.length > 0
                ? currentSubtopic.exampleIds.length
                : examples.length,
          },
        ]
      : []),
    ...(hasLab
      ? [
          {
            id: "lab" as AcademyReaderTab,
            label: "Simulation Lab",
            icon: "science",
          },
        ]
      : []),
    ...(video
      ? [
          {
            id: "lecture" as AcademyReaderTab,
            label: "Lecture",
            icon: "smart_display",
          },
        ]
      : []),
  ];

  return (
    <div
      className={`flex h-screen flex-col overflow-hidden reader-theme-${theme} ${
        theme === "sepia"
          ? "bg-[#fbf7ee] text-[#292524]"
          : theme === "midnight"
            ? "bg-[#000000] text-neutral-100"
            : "bg-[#f7f9fb] text-slate-900"
      }`}
    >
      {/* Reader Top Header Bar */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md shrink-0 w-full transition-colors ${
          zenMode ? "hidden" : ""
        } ${
          theme === "sepia"
            ? "border-[#e5d8be] bg-[#fbf7ee]/95"
            : theme === "midnight"
              ? "border-[#1F1F1F] bg-[#000000]/95 text-neutral-200"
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

        <div className="relative flex h-14 w-full items-center justify-between px-3 sm:px-4 lg:px-6">
          {/* Left Brand + Lessons Drawer Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 z-10">
            <Link
              href="/"
              className="flex shrink-0 items-center text-indigo-800 hover:opacity-80 transition-opacity"
              aria-label="Home"
            >
              <Image
                src={logo}
                alt="Theory of Intelligence"
                width={34}
                height={34}
                className="h-8 w-8 object-contain"
                priority
              />
            </Link>
            <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800" aria-hidden="true" />
            <button
              type="button"
              onClick={() => updateLeftNavOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all shadow-2xs shrink-0 cursor-pointer ${
                leftNavOpen
                  ? "border-slate-400 bg-slate-100 text-[#0F172A] dark:border-neutral-700 dark:bg-[#1C1C1C] dark:text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50 dark:border-neutral-800 dark:bg-[#121212] dark:text-neutral-300 dark:hover:bg-[#1C1C1C]"
              }`}
              aria-label={leftNavOpen ? "Close lessons drawer" : "Open lessons drawer"}
            >
              <span className="material-symbols-outlined text-[16px] text-slate-500">
                menu
              </span>
              <span>Lessons</span>
            </button>
          </div>

          {/* Center Segmented Reader Tabs (Desktop xl+) */}
          <div className="hidden xl:flex items-center justify-center min-w-0 flex-1 px-3">
            <nav
              className="flex items-center gap-1 rounded-xl bg-slate-100/90 dark:bg-[#121212] p-1 border border-slate-200/80 dark:border-[#222222] shrink-0 shadow-2xs pointer-events-auto max-w-full overflow-x-auto scrollbar-none"
              aria-label="Learning modes"
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 2xl:px-3 py-1 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      active
                        ? "bg-[#0F172A] dark:bg-[#1C1C1C] text-white dark:text-[#00D2B4] shadow-2xs font-bold border border-[#0F172A] dark:border-[#2E2E2E]"
                        : "text-slate-600 dark:text-neutral-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#18181B]"
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[15px] ${
                        active ? "text-[#00D2B4]" : "text-slate-500"
                      }`}
                      style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    >
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                    {tab.count !== undefined && tab.count > 0 ? (
                      <span
                        className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                          active
                            ? "bg-white/20 text-[#00D2B4]"
                            : "bg-slate-200/80 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300"
                        }`}
                      >
                        {tab.count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 shrink-0 z-10">
            {/* Global Light/Night 1-Click Toggle */}
            <ThemeToggle className="!h-8 !w-8 !rounded-lg" />

            {/* Reading Appearance Popover */}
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

                  <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    Text Scale
                  </div>
                  <div className="grid grid-cols-3 gap-1 mb-3">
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
              title="Zen Focus Mode"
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

            {/* Outline Drawer Toggle Button */}
            <button
              type="button"
              onClick={() => setRightTocOpen((v) => !v)}
              className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-all shadow-2xs cursor-pointer ${
                rightTocOpen
                  ? "border-slate-400 bg-slate-100 text-[#0F172A]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] hover:bg-slate-50"
              }`}
              title={rightTocOpen ? "Close Outline" : "Open Page Outline"}
              aria-label={rightTocOpen ? "Close outline drawer" : "Open page outline"}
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

        {/* Responsive Sub-Header Mode Tabs (< xl: tablet, split-screen, mobile) */}
        <div
          className={`flex xl:hidden h-11 items-center gap-1.5 overflow-x-auto px-3 sm:px-4 border-t scrollbar-none ${
            theme === "sepia"
              ? "border-[#e5d8be] bg-[#f5ebd6]/60 text-[#292524]"
              : theme === "midnight"
                ? "border-[#1F1F1F] bg-[#0a0a0a] text-neutral-200"
                : "border-slate-200/80 bg-slate-50/90 text-slate-800"
          }`}
          aria-label="Learning modes"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#0F172A] dark:bg-[#1C1C1C] text-white dark:text-[#00D2B4] border border-[#0F172A] dark:border-[#2E2E2E] shadow-2xs font-bold"
                    : "text-slate-600 dark:text-neutral-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#18181B]"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[15px] ${
                    active ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                  style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 ? (
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      active
                        ? "bg-white/20 text-[#00D2B4]"
                        : "bg-slate-200/80 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      {/* Symmetrical 3-Column Body Below Header */}
      <div className="flex flex-1 min-h-0 w-full overflow-hidden relative">
        {/* Left Drawer Backdrop (Mobile only) */}
        {leftNavOpen ? (
          <div
            className="fixed inset-0 top-[100px] z-40 bg-black/5 lg:hidden"
            onClick={() => updateLeftNavOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        {/* Left Navigation Sidebar / Drawer */}
        <aside
          className={`fixed lg:relative left-0 top-[100px] lg:top-0 z-50 lg:z-10 flex h-[calc(100vh-100px)] lg:h-full flex-col justify-between border-r transition-[transform,width] duration-200 ease-in-out shrink-0 overflow-hidden ${
            zenMode ? "hidden!" : ""
          } ${
            theme === "sepia"
              ? "border-[#e5d8be] bg-[#fbf7ee]"
              : theme === "midnight"
                ? "border-[#1F1F1F] bg-[#000000] text-neutral-200"
                : "border-slate-200 bg-white"
          } ${
            leftNavOpen
              ? "translate-x-0 w-72 sm:w-80 shadow-xl lg:shadow-none"
              : "-translate-x-full lg:translate-x-0 w-72 sm:w-80 lg:w-0 lg:border-r-0 shadow-none pointer-events-none"
          }`}
          aria-label="Lessons navigation drawer"
        >
          <div className="w-72 sm:w-80 h-full flex flex-col justify-between shrink-0">
            <div className="mb-2 px-5 pt-4 shrink-0 flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3">
              <Link
                href={effectiveBackHref}
                className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-neutral-400 hover:text-[#0F172A] dark:hover:text-white transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base">
                  arrow_back
                </span>
                <span>{effectiveBackLabel}</span>
              </Link>
              <button
                type="button"
                onClick={() => updateLeftNavOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#121212] text-slate-500 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-[#1C1C1C] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Close lessons drawer"
                title="Collapse sidebar"
              >
                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
              </button>
            </div>

            {currentNavIdx >= 0 ? (
              <div className="mx-5 mb-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#121212] border border-slate-200/60 dark:border-neutral-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-neutral-400 shrink-0">
                <span>Unit {currentNavIdx + 1} of {effectiveSideNavItems.length}</span>
                <span className="flex items-center gap-1 text-slate-500 dark:text-neutral-400">
                  <span className="material-symbols-outlined text-[13px] text-[#00D2B4]">timer</span>
                  ~{readTimeMinutes} min read
                </span>
              </div>
            ) : null}

            <nav className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-neutral-800/80 pb-6">
              {effectiveSideNavItems.map((item, idx) => {
                const active = !!item.active;
                const numStr = String(idx + 1).padStart(2, "0");
                const itemSlug = item.href.split("/").pop() || "";
                const isItemCompleted = !!(completedMap[itemSlug] || completedMap[item.href]);

                return (
                  <div key={`${item.href}-${idx}`} className="flex flex-col">
                    <div
                      className={`group flex items-center justify-between py-3 px-4 transition-all ${
                        active
                          ? "bg-slate-100/90 dark:bg-[#161616] text-[#0F172A] dark:text-white font-bold border-l-[3px] border-[#00D2B4]"
                          : "text-slate-700 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-[#121212] hover:text-[#0F172A] dark:hover:text-white hover:pl-5"
                      }`}
                    >
                      <Link
                        href={item.href}
                        onClick={(e) => {
                          if (active && subtopics.length > 1) {
                            e.preventDefault();
                            setSubtopicsDropdownOpen((prev) => !prev);
                          } else if (typeof window !== "undefined" && window.innerWidth < 1024) {
                            updateLeftNavOpen(false);
                          }
                        }}
                        className="flex items-baseline gap-3 min-w-0 flex-1 cursor-pointer"
                      >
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
                          {renderNavLabel(item.label)}
                        </span>
                      </Link>

                      {/* Dropdown toggle arrow if active and has subtopics */}
                      {active && subtopics.length > 1 ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setSubtopicsDropdownOpen((prev) => !prev);
                          }}
                          className="p-1 rounded-md hover:bg-slate-200/70 text-[#00A890] transition-colors cursor-pointer shrink-0 ml-1.5 flex items-center justify-center"
                          aria-label={subtopicsDropdownOpen ? "Collapse subtopics" : "Expand subtopics"}
                          title={subtopicsDropdownOpen ? "Collapse subtopics" : "Expand subtopics"}
                        >
                          <span
                            className={`material-symbols-outlined text-[20px] block transition-transform duration-200 ${
                              subtopicsDropdownOpen ? "rotate-180" : "rotate-0"
                            }`}
                          >
                            expand_more
                          </span>
                        </button>
                      ) : isItemCompleted ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                          Done
                        </span>
                      ) : (
                        <Link
                          href={item.href}
                          onClick={() => {
                            if (typeof window !== "undefined" && window.innerWidth < 1024) {
                              updateLeftNavOpen(false);
                            }
                          }}
                          className="material-symbols-outlined text-[20px] shrink-0 ml-1.5 text-slate-300 group-hover:text-[#0F172A] transition-colors"
                          title="Open lesson"
                          aria-label="Open lesson"
                        >
                          expand_more
                        </Link>
                      )}
                    </div>

                    {/* Subtopics Accordion Under Active Unit */}
                    {active && subtopics.length > 1 && subtopicsDropdownOpen ? (
                      <div
                        className={`border-t py-1.5 pl-6 pr-3 space-y-1 transition-colors dark:border-[#1F1F1F] dark:bg-[#000000] ${
                          theme === "sepia"
                            ? "border-[#e5d8be] bg-[#f4ebd9]/70"
                            : theme === "midnight"
                              ? "border-[#1F1F1F] bg-[#000000]"
                              : "border-slate-200/70 bg-[#F8FAFC] dark:bg-[#000000] dark:border-[#1F1F1F]"
                        }`}
                      >
                        {subtopics.map((sub, sIdx) => {
                          const isSubActive = activeSubtopicIndex === sIdx;
                          return (
                            <button
                              key={`${sub.id}-${sIdx}`}
                              type="button"
                              onClick={() => {
                                setActiveSubtopicIndex(sIdx);
                                if (!["theory", "explanation", "exercise", "examples"].includes(activeTab)) {
                                  setActiveTab("theory");
                                }
                                if (mainRef.current) {
                                  mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
                                }
                                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                                  updateLeftNavOpen(false);
                                }
                              }}
                              className={`w-full flex items-center gap-2.5 py-1.5 px-2.5 rounded-lg text-xs transition-all text-left cursor-pointer ${
                                isSubActive
                                  ? theme === "sepia"
                                    ? "bg-[#fbf7ee] text-[#292524] font-bold border border-[#e0d2b7] shadow-2xs"
                                    : "bg-white text-[#0F172A] font-bold border border-slate-200/90 shadow-2xs dark:bg-[#161616] dark:text-[#00D2B4] dark:border-[#27272A]"
                                  : theme === "sepia"
                                    ? "text-[#574c43] hover:text-[#292524] hover:bg-[#eae0cb]/60 font-medium"
                                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/50 font-medium dark:text-neutral-300 dark:hover:text-white dark:hover:bg-[#141414]"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full shrink-0 transition-colors ${
                                  isSubActive
                                    ? "bg-[#00D2B4] ring-2 ring-[#00D2B4]/20"
                                    : "bg-slate-300 dark:bg-neutral-600"
                                }`}
                              />
                              <span className="truncate">{renderNavLabel(sub.shortTitle)}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>

            {/* Bottom Quick Links */}
            <div className="mt-auto shrink-0 space-y-1 px-5 py-3 border-t border-slate-100 dark:border-slate-800">
              <Link
                href="/academy/exam-prep"
                className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base text-[#00D2B4]">fact_check</span>
                <span>Board Exam Prep</span>
              </Link>
              <Link
                href="/ai-lab"
                className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base text-[#00D2B4]">science</span>
                <span>STEM Visual Labs</span>
              </Link>
              <Link
                href="/concepts"
                className="flex items-center gap-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-base text-[#00D2B4]">menu_book</span>
                <span>Concept Book Index</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Focus Reading Container */}
        <main
          ref={mainRef}
          className={`relative min-h-0 min-w-0 flex-1 overflow-y-auto reader-font-${fontSize} ${
            theme === "sepia"
              ? "bg-[#fbf7ee]"
              : theme === "midnight"
                ? "bg-[#000000]"
                : "bg-[#f7f9fb]"
          }`}
        >
          <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-12 sm:px-6 md:px-8 md:pt-7 md:pb-16">
            {/* ARTICLE HEADER (Clean Editorial — Option 1) */}
            <header className="relative border-b border-slate-200/70 dark:border-neutral-800 pb-4 mb-6">
              {/* Orientation Eyebrow */}
              <div className="flex items-center gap-2 mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4]">
                <span>{renderNavLabel(displayTitle)}</span>
                {subtopics.length > 1 && currentSubtopic ? (
                  <>
                    <span className="text-slate-300 dark:text-neutral-600">•</span>
                    <span className="text-slate-500 dark:text-neutral-400 font-medium">
                      Concept {activeSubtopicIndex + 1} of {subtopics.length}
                    </span>
                  </>
                ) : null}
              </div>

              {/* Topic Title */}
              <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white tracking-tight leading-[1.25]">
                {renderNavLabel(currentSubtopic ? currentSubtopic.title : displayTitle)}
              </h1>

              {/* Optional custom header description when explicitly specified */}
              {headerDescription ? (
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-neutral-300 leading-relaxed max-w-2xl font-normal">
                  {headerDescription}
                </p>
              ) : null}
            </header>

            {/* TAB 1: THEORY */}
            {activeTab === "theory" ? (
              <div className="space-y-6">
                <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A] dark:prose-headings:text-slate-100">
                  <AcademyLessonMarkdownClient
                    markdown={subtopicTheoryMarkdown}
                    hideSimulations={true}
                  />
                </article>

                {subtopics.length > 1 ? (
                  <SubtopicBottomNav
                    subtopics={subtopics}
                    currentIndex={activeSubtopicIndex}
                    onSelect={handleSelectSubtopic}
                    hasExercises={hasExercises}
                    exerciseCount={activeSubtopicQuestions?.length}
                    theme={theme}
                    onGoToExercises={() => {
                      setActiveTab("exercise");
                      if (mainRef.current) {
                        mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                  />
                ) : null}
              </div>
            ) : null}

            {/* TAB 2: EXPLANATION */}
            {activeTab === "explanation" ? (
              <div className="space-y-6">
                {subtopicExplanationMarkdown ? (
                  <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A] dark:prose-headings:text-slate-100">
                    <AcademyLessonMarkdownClient
                      markdown={subtopicExplanationMarkdown}
                    />
                  </article>
                ) : (
                  <ComingSoonCard
                    icon="psychology"
                    title="Explanation — coming soon"
                    onReadTheory={() => setActiveTab("theory")}
                  >
                    A detailed explanation with visuals, analogies and key points for{" "}
                    <strong>{displayTitle}</strong> will be added soon. Meanwhile, read the Theory tab.
                  </ComingSoonCard>
                )}

                {subtopics.length > 1 ? (
                  <SubtopicBottomNav
                    subtopics={subtopics}
                    currentIndex={activeSubtopicIndex}
                    onSelect={handleSelectSubtopic}
                    hasExercises={hasExercises}
                    exerciseCount={activeSubtopicQuestions?.length}
                    theme={theme}
                    onGoToExercises={() => {
                      setActiveTab("exercise");
                      if (mainRef.current) {
                        mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
                      }
                    }}
                  />
                ) : null}
              </div>
            ) : null}

            {/* TAB 2: EXERCISES */}
            {activeTab === "exercise" ? (
              <div className="space-y-6">
                {exerciseQuestions && exerciseQuestions.length > 0 ? (
                  <ExerciseQuestionList
                    grade={grade}
                    subject={subject}
                    module={categorySlug}
                    lesson={currentTopicSlug}
                    exerciseSlug={exerciseSlug || undefined}
                    questions={exerciseScope === "all" ? exerciseQuestions : activeSubtopicQuestions}
                    activeQuestionNumber={activeExerciseQuestionNum}
                    activePartLabel={activeExercisePartLabel}
                    onSelectQuestion={(qNum, partLabel) => {
                      setActiveExerciseQuestionNum(qNum);
                      setActiveExercisePartLabel(partLabel);
                      setExpandedQuestionsMap((prev) => ({
                        ...prev,
                        [qNum]: true,
                      }));
                    }}
                    onOpenOutline={() => setRightTocOpen((prev) => !prev)}
                  />
                ) : exerciseMarkdown ? (
                  <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A]">
                    <AcademyLessonMarkdownClient markdown={exerciseMarkdown} />
                  </article>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-2xs">
                    <span className="material-symbols-outlined text-3xl text-slate-400">edit_note</span>
                    <h3 className="font-bold text-[#0F172A] text-base">Exercises Synchronizing</h3>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      Exercise practice questions for this unit are being prepared. Check back shortly!
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {/* TAB 3: WORKED EXAMPLES */}
            {activeTab === "examples" ? (
              <div className="space-y-6">
                {examples && examples.length > 0 ? (
                  <div className="space-y-6">
                    {activeSubtopicExamples.map((ex, idx) => (
                      <div
                        key={ex.id}
                        id={ex.id}
                        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-4"
                      >
                        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E6FAF7] text-[#00A890]">
                            <span className="material-symbols-outlined text-[17px]">lightbulb</span>
                          </span>
                          <h3 className="font-bold text-base sm:text-lg text-[#0F172A] leading-snug">
                            {renderNavLabel(ex.title)}
                          </h3>
                        </div>

                        <div className="text-slate-800 leading-relaxed">
                          <AcademyLessonMarkdownClient markdown={ex.statement} />
                        </div>

                        {ex.solution ? (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-5 mt-4 space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#00A890] font-mono flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[15px]">check_circle</span>
                              <span>Step-by-step Solution</span>
                            </div>
                            <div className="text-slate-700 leading-relaxed">
                              <AcademyLessonMarkdownClient markdown={ex.solution} />
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-2xs">
                    <span className="material-symbols-outlined text-3xl text-slate-400">lightbulb</span>
                    <h3 className="font-bold text-[#0F172A] text-base">Examples Included in Explanation</h3>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      Worked examples for this topic are integrated throughout the Explanation tab. Explore the explanation text above.
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {/* TAB: INTERACTIVE SIMULATION LAB */}
            {activeTab === "lab" && currentSubtopic?.interactiveLabId ? (
              <div className="space-y-6">
                <div id="simulation-lab" className="scroll-mt-24">
                  <StemLabRenderer labId={currentSubtopic.interactiveLabId} />
                </div>
              </div>
            ) : null}

            {/* TAB 4: LECTURE VIDEO */}
            {activeTab === "lecture" && video ? (
              <div className="space-y-6">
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
              </div>
            ) : null}

            {/* TAB: BOOK PAGES */}
            {activeTab === "textbook" ? (
              <div className="space-y-6">
                {textbookMarkdown ? (
                  <article className="prose prose-slate lesson-article w-full max-w-none! break-words prose-headings:text-[#0F172A]">
                    <AcademyLessonMarkdownClient markdown={textbookMarkdown} />
                  </article>
                ) : (
                  <ComingSoonCard
                    icon="auto_stories"
                    title="Book Pages — coming soon"
                    onReadTheory={() => setActiveTab("theory")}
                  >
                    Book pages for this chapter will be added soon. Meanwhile, read the Theory tab.
                  </ComingSoonCard>
                )}
              </div>
            ) : null}

            {/* Discussion & Community Comments Section */}
            <div className="mt-12">
              <LessonDiscussion
                key={`academy_${grade}_${subject}_${categorySlug}_${currentTopicSlug}`}
                lessonKey={`academy_${grade}_${subject}_${categorySlug}_${currentTopicSlug}`}
                lessonTitle={displayTitle}
                activeTab="theory"
                tabLabel="Lesson"
                theme={theme}
              />
            </div>

            {/* Rich Next / Previous Lesson Progression Cards */}
            {footerNav ?? (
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
                      {renderNavLabel(prevNav.label)}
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
                      {renderNavLabel(nextNav.label)}
                    </div>
                  </Link>
                ) : null}
              </div>
            )}
          </div>
        </main>

        {/* Right Drawer Backdrop (Mobile only) */}
        {rightTocOpen ? (
          <div
            className="fixed inset-0 top-[100px] z-40 bg-black/5 lg:hidden"
            onClick={() => setRightTocOpen(false)}
            aria-hidden="true"
          />
        ) : null}

        {/* Right Dynamic Outline Drawer (TOC) */}
        <aside
          className={`fixed lg:relative right-0 top-[100px] lg:top-0 z-50 lg:z-10 flex h-[calc(100vh-100px)] lg:h-full flex-col border-l transition-all duration-300 ease-in-out shrink-0 overflow-hidden ${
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
                      : activeTab === "explanation"
                        ? "Explanation Outline"
                        : activeTab === "textbook"
                          ? "Book Pages Outline"
                          : activeTab === "exercise"
                            ? "Questions Outline"
                            : activeTab === "examples"
                              ? "Examples Outline"
                              : activeTab === "lecture"
                                ? "Lecture Outline"
                                : "Outline"}
                  </h5>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {activeTab === "exercise" && exerciseQuestions && exerciseQuestions.length > 0
                      ? `${exerciseScope === "all" ? exerciseQuestions.length : activeSubtopicQuestions.length} Questions (${exerciseScope === "all" ? "Full Book" : "Subtopic"})`
                      : `${currentToc.length} items • ~${readTimeMinutes} min`}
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

            {/* Scope Switcher Inside Outline Drawer */}
            {activeTab === "exercise" &&
            exerciseQuestions &&
            exerciseQuestions.length > 0 &&
            currentSubtopic &&
            currentSubtopic.questionNumbers.length > 0 &&
            currentSubtopic.questionNumbers.length < exerciseQuestions.length ? (
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-[11px] font-semibold mb-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setExerciseScope("subtopic")}
                  className={`flex-1 py-1.5 px-2 text-center rounded-lg transition-all cursor-pointer ${
                    exerciseScope === "subtopic"
                      ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  This Concept ({activeSubtopicQuestions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setExerciseScope("all")}
                  className={`flex-1 py-1.5 px-2 text-center rounded-lg transition-all cursor-pointer ${
                    exerciseScope === "all"
                      ? "bg-[#0F172A] text-white shadow-2xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All Questions ({exerciseQuestions.length})
                </button>
              </div>
            ) : null}

            <nav className="flex-1 min-h-0 space-y-1 overflow-y-auto border-l-2 border-slate-100 pr-1">
              {activeTab === "exercise" && exerciseQuestions && exerciseQuestions.length > 0 ? (
                <div className="space-y-1.5 pt-1">
                  {(exerciseScope === "all" ? exerciseQuestions : activeSubtopicQuestions).map((q) => {
                    const isQuestionActive = activeExerciseQuestionNum === q.number;
                    const isExpanded = expandedQuestionsMap[q.number] ?? isQuestionActive;
                    const parts = q.parts ?? [];
                    const hasParts = parts.length > 0;

                    return (
                      <div key={q.number} className="rounded-lg transition-colors">
                        <div
                          className={`flex items-center justify-between gap-1 py-1.5 px-2 rounded-lg text-xs transition-all ${
                            isQuestionActive
                              ? "bg-slate-100 font-bold text-[#0F172A] ring-1 ring-[#00D2B4]"
                              : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectExerciseQuestion(
                                q.number,
                                parts[0]?.label ?? null,
                              );
                              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                                setRightTocOpen(false);
                              }
                            }}
                            className="flex-1 flex items-baseline gap-1.5 min-w-0 text-left cursor-pointer"
                          >
                            <span className="font-mono font-bold text-[11px] text-[#00A890] shrink-0">
                              Q{q.number}
                            </span>
                            <span className="min-w-0 text-xs line-clamp-1 leading-snug">
                              {renderNavLabel(q.statement) || `Question ${q.number}`}
                            </span>
                          </button>

                          {hasParts ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleQuestionExpanded(q.number);
                              }}
                              className="p-1 rounded hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors shrink-0 cursor-pointer"
                              aria-label={isExpanded ? "Collapse parts" : "Expand parts"}
                            >
                              <span className="material-symbols-outlined text-[15px] block">
                                {isExpanded ? "expand_more" : "chevron_right"}
                              </span>
                            </button>
                          ) : null}
                        </div>

                        {/* Collapsible Sub-Questions / Parts */}
                        {hasParts && isExpanded ? (
                          <div className="ml-4 pl-2 my-1 border-l-2 border-slate-200 space-y-0.5">
                            {parts.map((p) => {
                              const isPartActive =
                                isQuestionActive &&
                                activeExercisePartLabel?.trim().toLowerCase() ===
                                  p.label.trim().toLowerCase();

                              return (
                                <button
                                  key={p.label}
                                  type="button"
                                  onClick={() => {
                                    handleSelectExerciseQuestion(q.number, p.label);
                                    if (typeof window !== "undefined" && window.innerWidth < 1024) {
                                      setRightTocOpen(false);
                                    }
                                  }}
                                  className={`w-full flex items-baseline gap-2 py-1 px-2 rounded-md text-[11px] transition-all text-left cursor-pointer ${
                                    isPartActive
                                      ? "bg-[#E6FAF7] font-bold text-[#00A890] ring-1 ring-[#00D2B4]"
                                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                  }`}
                                >
                                  <span className="font-mono font-semibold shrink-0">
                                    ({p.label})
                                  </span>
                                  <span className="min-w-0 text-xs line-clamp-1 leading-snug">
                                    {renderNavLabel(p.text || `Part (${p.label})`)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}

                  {exerciseScope === "subtopic" &&
                  exerciseQuestions.length > activeSubtopicQuestions.length ? (
                    <button
                      type="button"
                      onClick={() => setExerciseScope("all")}
                      className="w-full mt-3 py-2 px-3 rounded-xl border border-dashed border-slate-300 hover:border-[#00D2B4] hover:bg-teal-50/50 text-[11px] text-slate-600 hover:text-[#00A890] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">add_circle</span>
                      <span>Show All {exerciseQuestions.length} Book Questions</span>
                    </button>
                  ) : null}
                </div>
              ) : currentToc.length === 0 ? (
                <div className="pl-3 text-xs text-slate-400">No outline items available</div>
              ) : (
                flattenToc(currentToc).map((item, idx) => {
                  const isActive = activeTocId === item.id;
                  return (
                    <a
                      key={`${item.id}-${idx}`}
                      className={`block py-1.5 transition-all text-xs -ml-[2px] leading-snug rounded-r ${
                        item.depth <= 2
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
                      <span className="line-clamp-2">{renderNavLabel(item.text)}</span>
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
                  <span>Lesson Discussion</span>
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

        {/* Textbook Slide-Over Panel */}
        {textbookMarkdown ? (
          <AcademyTextbookPanel
            isOpen={textbookOpen}
            onClose={() => setTextbookOpen(false)}
            title="Textbook Chapter"
            markdown={textbookMarkdown}
          />
        ) : null}
      </div>
    </div>
  );
}
