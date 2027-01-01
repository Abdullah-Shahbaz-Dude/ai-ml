"use client";

import Link from "next/link";
import Image from "next/image";
import { getBookExamResources } from "@/lib/content/academyExamResources";
import PublicSubjectResources from "./PublicSubjectResources";
import chapterHeroManifest from "@/components/dashboard/chapter-hero-manifest.json";
import styles from "./PublicStemCurriculum.module.css";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import katex from "katex";
import {
  filterModulesBySlug,
  isComputerExampleLessonSlug,
  isComputerExerciseLessonSlug,
  isMathTheoryLessonSlug,
  isPhysicsExampleLessonSlug,
  isPhysicsExerciseLessonSlug,
  resolveAcademyIndexView,
  type AcademyIndexView,
} from "@/lib/content/academyExercises";
import type { AcademyVideosFile } from "@/lib/content/academyVideos";
import type {
  CourseExtraKind,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import CourseExtrasView from "../../ai-ml/components/CourseExtrasView";
import CourseSyllabusView from "../../ai-ml/components/CourseSyllabusView";
import { syllabusTrackFromModules } from "@/lib/content/syllabusFromModules";
import AcademyLecturesView from "./AcademyLecturesView";
import type { SubjectConcept } from "@/lib/content/concepts";
import BookConceptIndexView from "./BookConceptIndexView";
import type { BookConceptIndex } from "@/lib/content/academyBookConceptIndex";
import ConceptBookIndexView from "./ConceptBookIndexView";

export type CourseIndexLesson = {
  label: string;
  title: string;
  href: string;
  status?: "complete" | "play" | "locked";
  required?: boolean;
  subtopics?: string[];
  exampleCount?: number;
  examples?: Array<{ id: string; label: string; title: string }>;
  exerciseTitle?: string;
  questionCount?: number;
  questions?: Array<{ number: number; statement: string; partCount?: number }>;
};

export type CourseIndexModule = {
  numberLabel: string;
  title: string;
  open?: boolean;
  lessons: CourseIndexLesson[];
};

export type SubjectTab = {
  slug: string;
  label: string;
  count: number;
  href: string;
};

type ModuleFilterMode = "all" | "basic" | "math" | "physics" | "computer";

type Props = {
  grade: string;
  subjectTitle: string;
  subjectKicker: string;
  allModules: CourseIndexModule[];
  /** How to filter allModules per resolved view (mirrors previous server-side logic). */
  moduleFilter?: ModuleFilterMode;
  subjectSlug: string;
  activeView?: AcademyIndexView;
  videos?: AcademyVideosFile | null;
  extrasAll?: Partial<Record<CourseExtraKind, CourseExtrasFile | null>>;
  concepts?: SubjectConcept[] | null;
  bookConceptIndex?: BookConceptIndex;
  /** Overrides the default `/academy/{grade}/{subject}` index URL. */
  baseHref?: string;
  /** Overrides the "{GRADE} • RIGOROUS CURRICULUM." hero line. */
  heroLine?: string;
  /** Sibling subjects shown as a pill row above the chapter list. */
  subjectTabs?: SubjectTab[];
  publicSubjectBooks?: Array<{ slug: string; label: string; href: string }>;
  /** A verified public paper or catalog link, provided by the server only. */
  mockPaperLink?: { href: string; label: string } | null;
};

function getQueryParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

function videoKeyFromHref(href: string): string {
  const learn = href.match(/^\/ai-ml\/[^/]+\/(.+)$/);
  if (learn?.[1]) return learn[1];
  const academy = href.match(/^\/academy\/[^/]+\/[^/]+\/(.+)$/);
  if (academy?.[1]) return academy[1];
  return href.replace(/^\//, "");
}

const VIEW_COPY: Record<
  AcademyIndexView,
  { title: string; description: string; emptyMessage?: string }
> = {
  theory: {
    title: "Curriculum & Chapters",
    description: "Chapter-by-chapter theory, step-by-step solved exercises, and worked examples.",
    emptyMessage: "No chapters are available for this course yet.",
  },
  grid: {
    title: "Module Grid",
    description: "Visual exploration cards for domain modules and units.",
    emptyMessage: "No modules available yet.",
  },
  exercise: {
    title: "Curriculum & Chapters",
    description: "Chapter-by-chapter theory, step-by-step solved exercises, and worked examples.",
    emptyMessage: "No chapters are available for this course yet.",
  },
  examples: {
    title: "Curriculum & Chapters",
    description: "Chapter-by-chapter theory, step-by-step solved exercises, and worked examples.",
    emptyMessage: "No chapters are available for this course yet.",
  },
  syllabus: {
    title: "Curriculum Syllabus",
    description: "Course chapter sequence roadmap and learning outcomes.",
  },
  lectures: {
    title: "Video Lectures",
    description: "Unit-by-unit video lessons and conceptual explanations.",
    emptyMessage: "Video lectures are coming soon for this subject.",
  },
  labs: {
    title: "Interactive Labs",
    description: "Hands-on visual STEM simulations reinforcing chapter concepts.",
  },
  quizzes: {
    title: "Chapter Quizzes",
    description: "SLO-aligned conceptual checks and board multiple choice questions.",
  },
  resources: {
    title: "Subject Resources",
    description: "Cheatsheets, formulas, and past-paper reference guides.",
  },
  concepts: {
    title: "Concept Library & Book Index",
    description: "A–Z first-principles index of definitions, building blocks, theorems, and syllabus cross-references.",
  },
};

function renderMathText(text: string): ReactNode {
  const raw = String(text ?? "").trim();
  if (!raw) return raw;

  // If text contains double-escaped LaTeX (\\dfrac, \\sqrt), collapse to single backslash
  let content = raw.replace(/\\\\([a-zA-Z]+)/g, "\\$1");

  // Regex for inline math $...$ or $$...$$
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+)\$/g;
  if (!regex.test(content)) {
    // If text contains unbracketed raw LaTeX command like \sqrt{...} or \log_
    if (/\\[a-zA-Z]+/.test(content)) {
      content = `$${content}$`;
      regex.lastIndex = 0;
    } else {
      return raw;
    }
  }
  regex.lastIndex = 0;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`txt-${lastIndex}`}>
          {content.slice(lastIndex, match.index)}
        </span>,
      );
    }

    const expr = (match[1] ?? match[2] ?? "").trim();
    try {
      const html = katex.renderToString(expr, {
        throwOnError: false,
        displayMode: false,
        strict: "ignore",
      });
      parts.push(
        <span
          key={`math-${match.index}`}
          className="inline-block max-w-full align-middle mx-0.5 [&_.katex]:text-inherit [&_.katex]:text-[1.05em]"
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      );
    } catch {
      parts.push(<span key={`err-${match.index}`}>{expr}</span>);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < content.length) {
    parts.push(
      <span key={`txt-${lastIndex}`}>{content.slice(lastIndex)}</span>,
    );
  }

  return parts.length > 0 ? <>{parts}</> : raw;
}

export default function AcademySubjectIndexClient({
  grade,
  subjectTitle,
  subjectKicker,
  allModules,
  moduleFilter = "all",
  subjectSlug,
  activeView: activeViewProp = "theory",
  videos = null,
  extrasAll,
  concepts = null,
  bookConceptIndex,
  baseHref = `/academy/${grade}/${subjectSlug}`,
  heroLine = `${grade.toUpperCase()} • RIGOROUS CURRICULUM.`,
  subjectTabs,
  publicSubjectBooks = [],
  mockPaperLink = null,
}: Props) {
  const [viewOverride, setViewOverride] = useState<AcademyIndexView | null>(null);

  // Resolve ?view= / ?exercise= deep links on mount (pages are statically rendered)
  useEffect(() => {
    setViewOverride(
      resolveAcademyIndexView({
        view: getQueryParam("view") ?? undefined,
        exercise: getQueryParam("exercise") ?? undefined,
      }),
    );
  }, []);

  // Keep the URL in sync when the user switches tabs client-side
  useEffect(() => {
    const onPopState = () => {
      setViewOverride(
        resolveAcademyIndexView({
          view: getQueryParam("view") ?? undefined,
          exercise: getQueryParam("exercise") ?? undefined,
        }),
      );
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const selectView = (view: AcademyIndexView) => {
    setViewOverride(view);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("exercise");
    if (view === "theory") url.searchParams.delete("view");
    else url.searchParams.set("view", view);
    window.history.pushState(null, "", url);
  };

  const rawActiveView = viewOverride ?? activeViewProp;
  const activeView: AcademyIndexView =
    rawActiveView === "exercise" || rawActiveView === "examples"
      ? "theory"
      : rawActiveView;
  const copy = VIEW_COPY[activeView] || VIEW_COPY.theory;

  // Mirror the per-subject module filtering that pages previously applied server-side
  const modules = useMemo<CourseIndexModule[]>(() => {
    switch (moduleFilter) {
      case "math": {
        const filtered = filterModulesBySlug(allModules, isMathTheoryLessonSlug);
        return filtered.length > 0 ? filtered : allModules;
      }
      case "physics":
        return rawActiveView === "exercise"
          ? filterModulesBySlug(allModules, isPhysicsExerciseLessonSlug, {
              lessonLabel: "EXERCISE",
              open: false,
            })
          : rawActiveView === "examples"
            ? filterModulesBySlug(allModules, isPhysicsExampleLessonSlug, {
                lessonLabel: "EXAMPLE",
                open: false,
              })
            : rawActiveView === "theory" ||
                rawActiveView === "lectures" ||
                rawActiveView === "syllabus"
              ? filterModulesBySlug(
                  allModules,
                  (slug) =>
                    !isPhysicsExerciseLessonSlug(slug) &&
                    !isPhysicsExampleLessonSlug(slug),
                )
              : [];
      case "computer":
        return rawActiveView === "exercise"
          ? filterModulesBySlug(allModules, isComputerExerciseLessonSlug, {
              lessonLabel: "EXERCISE",
              open: false,
            })
          : rawActiveView === "examples"
            ? filterModulesBySlug(allModules, isComputerExampleLessonSlug, {
                lessonLabel: "EXAMPLE",
                open: false,
              })
            : rawActiveView === "theory" ||
                rawActiveView === "lectures" ||
                rawActiveView === "syllabus"
              ? filterModulesBySlug(
                  allModules,
                  (slug) =>
                    !isComputerExerciseLessonSlug(slug) &&
                    !isComputerExampleLessonSlug(slug),
                )
              : [];
      case "basic":
        return rawActiveView === "theory" ||
          rawActiveView === "lectures" ||
          rawActiveView === "syllabus"
          ? allModules
          : [];
      default:
        return allModules;
    }
  }, [allModules, moduleFilter, rawActiveView]);

  const [activeModuleIdx, setActiveModuleIdx] = useState<number>(0);
  const [openEditorialLesson, setOpenEditorialLesson] = useState<string | null>(null);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [expandedExamples, setExpandedExamples] = useState<Record<string, boolean>>({});
  const [expandedExercise, setExpandedExercise] = useState<Record<string, boolean>>({});

  const toggleExamples = (href: string) => {
    setExpandedExamples((prev) => ({
      ...prev,
      [href]: !prev[href],
    }));
  };

  const toggleExercise = (href: string) => {
    setExpandedExercise((prev) => ({
      ...prev,
      [href]: !prev[href],
    }));
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("academy_completed_lessons");
      if (saved) {
        setCompletedMap(JSON.parse(saved));
      }
    } catch {}

    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem("academy_completed_lessons");
        if (saved) {
          setCompletedMap(JSON.parse(saved));
        }
      } catch {}
    };
    window.addEventListener("academy_lesson_progress_updated", handleUpdate);
    return () => {
      window.removeEventListener("academy_lesson_progress_updated", handleUpdate);
    };
  }, []);

  const allLessons = useMemo(() => {
    return modules.flatMap((m) => m.lessons);
  }, [modules]);

  const totalLessons = allLessons.length;

  const isLessonDone = (href: string) => {
    const slug = href.split("/").pop() || "";
    return !!(completedMap[slug] || completedMap[href]);
  };

  const totalCompleted = allLessons.filter((l) => isLessonDone(l.href)).length;
  const overallPercent =
    totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

  const firstUncompleted = allLessons.find((l) => !isLessonDone(l.href));
  const resumeHref =
    firstUncompleted?.href ||
    (allLessons.length > 0 ? allLessons[0].href : baseHref);

  const showConcepts = activeView === "concepts";
  const showLecturesGallery =
    activeView === "lectures" && modules.length > 0;
  const showSyllabus = activeView === "syllabus";
  const showExtras = isCourseExtraKind(activeView);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (activeView as CourseExtraKind)
    : null;
  const extras = extrasKind ? (extrasAll?.[extrasKind] ?? null) : null;

  const isAnswersAppendix = (m: CourseIndexModule) => grade === "10th" && subjectSlug === "math" && m.lessons.some(l => l.href === "/academy/10th/math/answers/answers");
  const chapterCount = modules.filter(m => !isAnswersAppendix(m)).length;
  const activeModule = modules[activeModuleIdx] || modules[0];
  // Public numbered STEM books only; unrelated subjects and non-curriculum views remain unchanged.
  const redesignedCurriculum = /^(9|10|11|12)th$/.test(grade) && ["physics", "math", "computer"].includes(subjectSlug) && rawActiveView === "theory" && baseHref === `/academy/${grade}/${subjectSlug}` && modules.some(module => module.lessons.length > 0);
  const currentPublicBook = baseHref === `/academy/${grade}/${subjectSlug}`
    ? publicSubjectBooks.find(book => book.slug === subjectSlug)
    : undefined;
  const publicBookSelector = currentPublicBook && publicSubjectBooks.length > 1 && (
                      <nav aria-label={`Class ${grade.replace("th", "")} subject books`} data-public-subject-switch className={styles.subjectSwitch}>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Class {grade.replace("th", "")} books</span>
                        <details className={styles.subjectSwitchDetails}>
                          <summary className={styles.subjectSwitchSummary}>
                            <span className="min-w-0 truncate">{currentPublicBook.label}</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                          </summary>
                          <div className={styles.subjectSwitchLinks}>
                            {publicSubjectBooks.map(book => (
                              <Link key={book.slug} href={activeView === "theory" ? book.href : `${book.href.split("#")[0]}?view=${activeView}#chapters-curriculum`} prefetch={false} aria-current={book.slug === subjectSlug ? "page" : undefined} className={styles.subjectSwitchLink} onClick={event => event.currentTarget.closest("details")?.removeAttribute("open")}>
                                {book.label}
                              </Link>
                            ))}
                          </div>
                        </details>
                      </nav>
                    );
  const chapterSlug = activeModule?.lessons[0]?.href.split("/")[4];
  const chapterArt = redesignedCurriculum && chapterSlug
    ? (chapterHeroManifest as Record<string, { src: string; alt: string }>)[`${grade}/${subjectSlug}/${chapterSlug}`]
    : undefined;
  const boardGrade = /^(9|10|11|12)th$/.test(grade);
  const showChapterLinks = boardGrade && ["math", "physics", "computer"].includes(subjectSlug);
  const subjectHeadline = boardGrade ? `${subjectKicker} ${subjectTitle.replace(/\s*\(Class \d+\)$/, "")}` : subjectKicker;

  const workstationCallout = useMemo(() => {
    if (subjectSlug === "physics") {
      return {
        badge: "INTERACTIVE LAB • KINEMATICS & OPTICS",
        title: "Simulate Projectile Trajectories & Wave Optics",
        description:
          "Manipulate equations of motion, acceleration vectors, and wave interference in real time within the interactive laboratory.",
        primaryActionLabel: "Launch Physics Simulations",
        primaryActionHref: "/ai-lab",
      };
    }
    if (subjectSlug === "math") {
      return {
        badge: "INTERACTIVE LAB • CALCULUS & VECTORS",
        title: "Explore Dynamic Tangent Secants & Riemann Sums",
        description:
          "Visualize derivatives as tangent limits, integrate Riemann area under curves, and inspect vector geometry in 2D & 3D space.",
        primaryActionLabel: "Launch Mathematics Labs",
        primaryActionHref: "/ai-lab",
      };
    }
    if (subjectSlug === "computer") {
      return {
        badge: "INTERACTIVE LAB • LOGIC & COMPUTATION",
        title: "Simulate Digital Logic Gates & Sorting Algorithms",
        description:
          "Assemble combinational circuits, toggle logic gates (AND, OR, NOT, XOR), and benchmark sorting algorithms with live memory visualization.",
        primaryActionLabel: "Launch Computing Labs",
        primaryActionHref: "/ai-lab",
      };
    }
    return {
      badge: "INTERACTIVE LAB • 18 STEM WORKSTATIONS",
      title: "Bridge High-School Science to Computational AI",
      description:
        "Connect textbook physics, mathematics, and computing to real-world artificial intelligence models and symbolic solvers.",
      primaryActionLabel: "Open Interactive Laboratories",
      primaryActionHref: "/ai-lab",
    };
  }, [subjectSlug]);

  return (
    <div className="w-full overflow-x-clip bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL SUBJECT HERO
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 overflow-hidden">
          <div className="mx-auto max-w-7xl">
            {/* Responsive Bold Headlines */}
            <div className="space-y-1 sm:space-y-2 max-w-5xl">
              <h1 className="space-y-1 sm:space-y-2">
                <span className="block text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] break-words">
                  {boardGrade ? "Study" : "Master"}{" "}
                </span>
                <span className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.95] flex flex-wrap items-baseline gap-2 sm:gap-4">
                  <span>{subjectHeadline}</span>{" "}
                  <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                    {boardGrade ? "notes & practice." : "first principles."}
                  </span>
                </span>
              </h1>
              <h2 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-slate-400 uppercase leading-[0.95] break-words">
                {heroLine}
              </h2>
            </div>

            {/* Asymmetric Subtitle & Action Grid */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 leading-snug max-w-2xl font-sans">
                  Chapter-by-chapter theory notes, step-by-step textbook exercises,
                  video lectures, and SLO-aligned board examination prep for {subjectTitle}.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <Link
                  href={resumeHref}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>
                    {totalCompleted > 0 ? "Resume Learning" : "Start First Chapter"}
                  </span>
                  <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
                <a
                  href="#chapters-curriculum"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-all hover:bg-slate-50 shadow-sm active:scale-95 border-0 cursor-pointer"
                >
                  <span>Browse Chapters</span>
                  <span className="text-[#00D2B4] font-mono text-xs">↓</span>
                </a>
                {mockPaperLink && (
                  <Link href={mockPaperLink.href} prefetch={false}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:border-[#00D2B4] hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#121212] dark:text-white dark:hover:border-[#00D2B4] dark:hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-[#00D2B4]">
                    {mockPaperLink.label}<span aria-hidden="true" className="text-[#00D2B4] font-mono">→</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-white py-10 px-4 sm:px-6 lg:px-8 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                {chapterCount}
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Textbook Chapters
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                {totalLessons}
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Lessons & Exercises
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                Step-by-step
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Available worked solutions
              </div>
            </div>
            <div className="border-l-[3px] border-[#52C69D] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
                {overallPercent}%
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                {totalCompleted} / {totalLessons} Completed
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. DASHBOARD VIEWS & CHAPTER DIRECTORY
           ========================================================================= */}
        <section id="chapters-curriculum" className="lg:h-screen lg:max-h-screen flex flex-col overflow-hidden bg-[#f7f9fb] dark:bg-[#000000]">
          {/* Top: Navigation Tabs Bar */}
          <div className="shrink-0 px-4 sm:px-6 lg:px-8 pt-3 pb-2.5 bg-[#f7f9fb]/95 dark:bg-[#000000]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#1F1F1F]">
            <div className={`mx-auto max-w-7xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 ${currentPublicBook ? styles.publicToolbar : ""}`}>
              <div className={`flex flex-1 items-center gap-2 min-w-0 max-sm:basis-full ${currentPublicBook ? styles.toolbarNavigation : "overflow-x-auto scrollbar-none"}`}>
              <button
                type="button"
                onClick={() => selectView("theory")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  activeView === "theory"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#141414] dark:border dark:border-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    activeView === "theory"
                      ? "text-[#00D2B4]"
                      : "text-slate-500"
                  }`}
                >
                  format_list_bulleted
                </span>
                <span>Curriculum & Chapters</span>
              </button>

              <button
                type="button"
                onClick={() => selectView("lectures")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  activeView === "lectures"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#141414] dark:border dark:border-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    activeView === "lectures" ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  smart_display
                </span>
                <span>Video Lectures</span>
              </button>

              <button
                type="button"
                onClick={() => selectView("syllabus")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showSyllabus
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#141414] dark:border dark:border-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    showSyllabus ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  account_tree
                </span>
                <span>Curriculum Syllabus</span>
              </button>

              <button
                type="button"
                onClick={() => selectView("resources")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showExtras
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#141414] dark:border dark:border-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    showExtras ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  folder_open
                </span>
                <span>Exam Prep & Resources</span>
              </button>

              <button
                type="button"
                onClick={() => selectView("concepts")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showConcepts
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#141414] dark:border dark:border-transparent"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    showConcepts ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  menu_book
                </span>
                <span>Concept Library</span>
              </button>
                </div>

                {publicBookSelector && <div className={styles.toolbarBookPicker}>{publicBookSelector}</div>}
                {/* Quick Return to Overview */}
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#141414] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                  title="Scroll back to Overview"
                  aria-label="Overview"
                >
                  <span aria-hidden="true">↑</span>
                </button>
              </div>
            </div>

          {/* Middle: Workstation Explorer (Fills remaining screen height) */}
          <div className="flex-1 min-h-0 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-3 overflow-hidden flex flex-col">
            {subjectTabs && subjectTabs.length > 0 && (
              <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar scrollbar-none rounded-xl bg-slate-200/50 dark:bg-[#141414] p-1.5 mb-2">
                {subjectTabs.map((tab) => {
                  const isActive = tab.slug === subjectSlug;
                  return (
                    <Link
                      key={tab.slug}
                      href={tab.href}
                      prefetch={false}
                      scroll={false}
                      className={`shrink-0 rounded-lg px-4 py-2 font-mono text-xs sm:text-sm transition-all ${
                        isActive
                          ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] font-bold shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-[#202020] hover:text-[#0F172A] dark:hover:text-white dark:border dark:border-transparent"
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </Link>
                  );
                })}
              </div>
            )}

            {/* TAB CONTENT: CONCEPTS, SYLLABUS, LECTURES, EXTRAS, OR CHAPTER VIEW */}
            {showConcepts ? (
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 scrollbar-thin">
                {bookConceptIndex ? <BookConceptIndexView subjectTitle={subjectTitle} modules={allModules} index={bookConceptIndex} /> : <ConceptBookIndexView
                  compactPublic={Boolean(currentPublicBook)}
                  subjectTitle={subjectTitle}
                  subjectSlug={subjectSlug}
                  concepts={concepts || []}
                  baseHref={baseHref}
                />}
              </div>
            ) : showExtras && extrasKind ? (
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 scrollbar-thin">
                {currentPublicBook && extrasKind === "resources" ? <PublicSubjectResources title={copy.title} description={copy.description} items={getBookExamResources(grade,subjectSlug,mockPaperLink,extras?.items ?? [])} /> : <CourseExtrasView
                  kind={extrasKind}
                  title={copy.title}
                  description={copy.description}
                  items={extras?.items ?? []}
                  courseLabel={subjectKicker}
                />}
              </div>
            ) : showSyllabus ? (
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 scrollbar-thin">
                <CourseSyllabusView
                  title={copy.title}
                  description={copy.description}
                  tracks={[
                    syllabusTrackFromModules(modules, {
                      title: copy.title,
                      description: copy.description,
                      phaseTitle: subjectTitle,
                    }),
                  ]}
                  activeTrackId="main"
                  publicBrand={Boolean(currentPublicBook)}
                  publicArt={currentPublicBook ? chapterHeroManifest : undefined}
                />
              </div>
            ) : showLecturesGallery ? (
              <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain scrollbar-thin ${currentPublicBook ? styles.videoSurface : "pr-1"}`}>
                <AcademyLecturesView
                  compactPublic={boardGrade && baseHref === `/academy/${grade}/${subjectSlug}` && publicSubjectBooks.some(book => book.slug === subjectSlug)}
                  modules={boardGrade && baseHref === `/academy/${grade}/${subjectSlug}` && publicSubjectBooks.some(book => book.slug === subjectSlug) ? allModules : modules}
                  videos={videos || { channelUrl: undefined, videos: {} }}
                  courseTitle={copy.title}
                  courseDescription={copy.description}
                />
              </div>
            ) : (
              /* Two-Column Chapter & Lesson Explorer (Python Page Style) */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-0 items-stretch" data-public-stem-curriculum={redesignedCurriculum ? `${grade}/${subjectSlug}` : undefined}>
                {/* Left Chapter Selector (Matching Card Shell) */}
                <div className="lg:col-span-4 h-full min-h-0">
                  <div className={`h-full flex flex-col min-h-0 bg-white dark:bg-[#0D0D0D] rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] p-4 sm:p-5 shadow-2xs ${redesignedCurriculum ? styles.chapterRail : ""}`}>
                    {/* Active Chapter Header matching Right Card */}
                    <div className="shrink-0 pb-3 mb-2 border-b border-slate-100 dark:border-[#1F1F1F] flex items-center justify-between">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                          Textbook Chapters
                        </h2>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                          {chapterCount} Chapters • Syllabus
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-100 dark:bg-[#1A1A1A] px-2.5 py-0.5 text-[11px] font-mono font-medium text-slate-600 dark:text-slate-300">
                        {totalLessons} units
                      </span>
                    </div>

                    {/* Scrollable Chapters List inside the Card */}
                    <div className="flex-1 min-h-0 space-y-1.5 overflow-y-auto overscroll-contain pr-1.5 scrollbar-thin">
                      {modules.map((m, idx) => {
                        const isActive = idx === activeModuleIdx;
                        const appendix = isAnswersAppendix(m);
                        const chapterClass = `${redesignedCurriculum ? styles.chapterRow : ""} min-w-0 flex-1 text-left py-2.5 px-3.5 rounded-xl border transition-all cursor-pointer ${
                              isActive
                                ? "bg-[#0F172A] dark:bg-[#181818] border-[#0F172A] dark:border-[#333333] text-white shadow-sm"
                                : "bg-slate-50/70 dark:bg-[#121212] border-slate-200/70 dark:border-[#1F1F1F] hover:bg-slate-100/80 dark:hover:bg-[#181818] hover:border-slate-300 dark:hover:border-[#2A2A2A] text-slate-700 dark:text-slate-300"
                            }`;
                        const chapterLabel = (<>
<div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-mono text-xs font-bold uppercase tracking-wider ${
                                  isActive ? "text-[#00D2B4]" : "text-slate-400 dark:text-slate-500"
                                }`}
                              >
                                {appendix ? "Appendix" : m.numberLabel}
                              </span>
                              <span
                                className={`text-[11px] font-mono ${
                                  isActive ? "text-slate-300" : "text-slate-400 dark:text-slate-500"
                                }`}
                              >
                                {m.lessons.length} {m.lessons.length === 1 ? "unit" : "units"}
                              </span>
                            </div>
                            <h4
                              className={`text-sm sm:text-[14.5px] font-semibold tracking-tight mt-1 line-clamp-1 ${
                                isActive ? "text-white" : "text-slate-800 dark:text-slate-200"
                              }`}
                            >
                              {m.title}
                            </h4>
                        </>);
                        return (
                          <div key={idx} className="flex items-stretch gap-1.5">
                          {redesignedCurriculum && m.lessons[0]?.href ? (
                            <Link href={m.lessons[0].href} prefetch={false} className={chapterClass} aria-current={isActive ? "true" : undefined}
                              title={`Show Chapter ${m.numberLabel}: ${m.title}. Open in new tab to read directly.`}
                              onClick={(event) => { if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey && event.button === 0) { event.preventDefault(); setActiveModuleIdx(idx); setOpenEditorialLesson(null); } }}
                              onKeyDown={(event) => { if (event.key === " ") { event.preventDefault(); setActiveModuleIdx(idx); setOpenEditorialLesson(null); } }}>
                              {chapterLabel}
                            </Link>
                          ) : (
                            <button type="button" onClick={() => setActiveModuleIdx(idx)} className={chapterClass}>{chapterLabel}</button>
                          )}
                          {!redesignedCurriculum && showChapterLinks && m.lessons[0]?.href && (
                            <Link
                              href={m.lessons[0].href}
                              prefetch={false}
                              aria-label={appendix ? "Open Answers appendix" : `Open Chapter ${m.numberLabel}: ${m.title}`}
                              title={`Open ${m.title}`}
                              className="inline-flex w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white text-teal-700 transition-colors hover:border-teal-300 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-teal-600 dark:border-[#1F1F1F] dark:bg-[#121212] dark:text-[#00D2B4]"
                            >
                              <span aria-hidden="true" className="text-xl font-semibold leading-none">→</span>
                              <span className="sr-only">{appendix ? "Answers appendix" : `Chapter ${m.numberLabel}: ${m.title}`}</span>
                            </Link>
                          )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Lessons List (Python Page Clean Editorial divide-y Design) */}
                <div className="lg:col-span-8 h-full min-h-0">
                  {activeModule ? (
                    <div className={`h-full flex flex-col min-h-0 bg-white dark:bg-[#0D0D0D] rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] p-4 sm:p-5 lg:p-6 shadow-2xs ${redesignedCurriculum ? `${styles.contentSurface} ${styles.editorial}` : ""}`} data-public-stem-content={redesignedCurriculum ? "true" : undefined}>
                      {/* Active Chapter Header */}
                      <div className={`shrink-0 pb-3 mb-2 border-b border-slate-100 dark:border-[#1F1F1F] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 ${redesignedCurriculum ? styles.chapterIntro : ""}`}>
                        <div className="min-w-0">
                          {redesignedCurriculum && <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-[#00D2B4]">{subjectKicker} {subjectTitle.replace(/\s*\(Class \d+\)$/, "")} · {isAnswersAppendix(activeModule) ? "Answers appendix" : `Chapter ${activeModule.numberLabel}`}</p>}
                          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                            {activeModule.title}
                          </h2>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                            {activeModule.lessons.length}{" "}
                            {activeModule.lessons.length === 1 ? "Lesson" : "Lessons"}{redesignedCurriculum ? "" : ` • ${isAnswersAppendix(activeModule) ? "Answers appendix" : `Chapter ${activeModule.numberLabel}`}`}
                          </p>
                        </div>
                        {chapterArt && <Image src={chapterArt.src.replace("/dashboard-chapters/", "/curriculum-chapters/")} alt={chapterArt.alt} width={1200} height={subjectSlug === "math" ? 253 : 340} loading="lazy" unoptimized className={styles.chapterArt} />}
                      </div>

                      {activeModule.lessons.length === 0 ? (
                        <div className="flex-1 min-h-0 flex items-center justify-center py-12 text-center text-sm text-slate-500 dark:text-slate-400 font-mono">
                          {copy.emptyMessage || "No lessons available yet in this chapter."}
                        </div>
                      ) : (
                        <div className={`flex-1 min-h-0 overflow-y-auto overscroll-contain pr-2 scrollbar-thin divide-y divide-slate-200/80 dark:divide-[#1F1F1F] ${redesignedCurriculum ? styles.lessonList : ""}`}>
                          {activeModule.lessons.map((lesson, lIdx) => {
                            const numStr = String(lIdx + 1).padStart(2, "0");
                            const isDone = isLessonDone(lesson.href);
                            const vKey = videoKeyFromHref(lesson.href);
                            const hasVideo = Boolean(String(videos?.videos?.[vKey]?.youtubeId ?? "").trim());
                            const accordion = redesignedCurriculum;
                            const lessonExpanded = openEditorialLesson === lesson.href;
                            const detailId = `curriculum-lesson-${activeModuleIdx}-${lIdx}`;
                            const detailCounts = [lesson.subtopics?.length ? `${lesson.subtopics.length} ${lesson.subtopics.length === 1 ? "topic" : "topics"}` : "", lesson.exampleCount ? `${lesson.exampleCount} ${lesson.exampleCount === 1 ? "example" : "examples"}` : "", lesson.questionCount ? `${lesson.questionCount} ${lesson.questionCount === 1 ? "question" : "questions"}` : ""].filter(Boolean).join(" · ");
                            return (
                              <div
                                key={lesson.href || lIdx}
                                className={`${redesignedCurriculum ? styles.lessonCard : ""} py-3.5 px-3 sm:px-4 transition-all rounded-lg ${
                                  isDone
                                    ? "hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                                    : "hover:bg-slate-100/60 dark:hover:bg-[#141414]"
                                }`}
                              >
                                {accordion ? (
                                  <button type="button" className={styles.lessonHeader} aria-expanded={lessonExpanded} aria-controls={detailId} onClick={() => setOpenEditorialLesson(lessonExpanded ? null : lesson.href)}>
                                    <span className="min-w-0 flex-1 text-left">
                                      <span className={styles.lessonTitle}>{lesson.title}</span>
                                      {detailCounts && <span className={styles.lessonCounts}>{detailCounts}</span>}
                                    </span>
                                    {hasVideo && <span className={styles.lessonStatus}>Video</span>}
                                    <span className={styles.lessonDisclosure}><span>{lessonExpanded ? "Collapse" : "Expand"}</span><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" className={lessonExpanded ? "rotate-180" : ""}><path d="m6 9 6 6 6-6"/></svg></span>
                                  </button>
                                ) : (
                                <div className="flex items-center justify-between gap-3">
                                  <Link
                                    href={lesson.href}
                                    prefetch={false}
                                    className="group/title flex items-baseline gap-4 min-w-0 flex-1"
                                  >
                                    {isDone ? (
                                      <span className="material-symbols-outlined text-[17px] font-bold text-emerald-600 dark:text-emerald-400 transition-colors shrink-0 self-center">
                                        check_circle
                                      </span>
                                    ) : (
                                      <span className="text-sm font-mono font-bold text-slate-400 group-hover/title:text-[#0F172A] dark:group-hover/title:text-white transition-colors shrink-0">
                                        {numStr}
                                      </span>
                                    )}
                                    <span
                                      className={`text-base sm:text-lg transition-colors ${
                                        isDone
                                          ? "font-medium text-slate-800 dark:text-slate-200 group-hover/title:text-emerald-950 dark:group-hover/title:text-emerald-300"
                                          : "font-medium text-slate-800 dark:text-slate-200 group-hover/title:text-[#0F172A] dark:group-hover/title:text-white"
                                      }`}
                                    >
                                      {lesson.title}
                                    </span>
                                  </Link>

                                  <div className="flex items-center gap-2.5 shrink-0 ml-4">
                                    {hasVideo && (
                                      <span
                                        title="Video lecture available"
                                        className="inline-flex items-center gap-1 rounded-full bg-teal-500/10 dark:bg-[#00D2B4]/15 border border-teal-500/20 dark:border-[#00D2B4]/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-teal-700 dark:text-[#00D2B4]"
                                      >
                                        <span className="material-symbols-outlined text-[13px]">
                                          smart_display
                                        </span>
                                        <span className="hidden sm:inline">Video</span>
                                      </span>
                                    )}
                                    {isDone ? (
                                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40 font-mono">
                                        <span className="material-symbols-outlined text-[13px]">
                                          check
                                        </span>
                                        <span className="hidden sm:inline">Completed</span>
                                      </span>
                                    ) : null}
                                    <Link
                                      href={lesson.href}
                                      prefetch={false}
                                      className="group/arrow flex items-center p-1"
                                      title="Open lesson"
                                    >
                                      <span className="material-symbols-outlined text-slate-300 dark:text-slate-600 text-lg transition-transform group-hover/arrow:translate-x-1.5 group-hover/arrow:text-[#0F172A] dark:group-hover/arrow:text-white">arrow_forward</span>
                                    </Link>
                                  </div>
                                </div>


                                )}
                                <div id={accordion ? detailId : undefined} hidden={accordion && !lessonExpanded} className={accordion ? styles.lessonDetails : "contents"}>
                                {accordion && <Link href={lesson.href} prefetch={false} className={styles.readLesson}>Read Lesson <span aria-hidden="true">→</span></Link>}
                                {(() => {
                                  const subtopics = lesson.subtopics || [];
                                  const hasExamples =
                                    lesson.exampleCount !== undefined && lesson.exampleCount > 0;
                                  const hasExercise =
                                    lesson.questionCount !== undefined && lesson.questionCount > 0;

                                  if (subtopics.length === 0 && !hasExamples && !hasExercise) {
                                    return null;
                                  }

                                  const mid = Math.ceil(subtopics.length / 2);
                                  const col1 = subtopics.slice(0, mid);
                                  const col2 = subtopics.slice(mid);

                                  const renderSubItem = (sub: string, sIdx: number) => {
                                    const isLab = /lab|interactive|visualizer|simulator/i.test(sub);
                                    return (
                                      <Link
                                        key={sIdx}
                                        href={`${lesson.href}?subtopic=${sIdx}`}
                                        prefetch={false}
                                        className="group/sub flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-[#00D2B4] transition-colors py-1 min-w-0"
                                      >
                                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-neutral-600 group-hover/sub:bg-[#00D2B4] group-hover/sub:scale-125 transition-all mt-1.5 shrink-0" />
                                        <span className="font-normal leading-snug break-words flex-1">
                                          {renderMathText(sub)}
                                        </span>
                                        {isLab && (
                                          <span className="text-[10px] font-mono text-[#00D2B4] font-semibold shrink-0 mt-0.5">
                                            ✦ Lab
                                          </span>
                                        )}
                                      </Link>
                                    );
                                  };

                                  const exampleControl = hasExamples && (
                                                <button
                                                  type="button"
                                                  onClick={() => toggleExamples(lesson.href)}
                                                  data-curriculum-action={redesignedCurriculum ? "example" : undefined}
                                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                                                    expandedExamples[lesson.href]
                                                      ? "bg-amber-500 text-white shadow-xs"
                                                      : "bg-white dark:bg-[#1A1A1A] text-slate-700 dark:text-neutral-300 border border-slate-200 dark:border-[#2C2C2C] hover:border-amber-400 dark:hover:border-amber-500/50 hover:text-amber-700 dark:hover:text-amber-300"
                                                  }`}
                                                  aria-expanded={!!expandedExamples[lesson.href]} aria-controls={redesignedCurriculum ? `${detailId}-examples` : undefined}
                                                >
                                                  <span className={`material-symbols-outlined text-[15px] ${expandedExamples[lesson.href] ? "text-white" : "text-amber-500"}`}>
                                                    lightbulb
                                                  </span>
                                                  <span>
                                                    {lesson.exampleCount} Worked {lesson.exampleCount === 1 ? "Example" : "Examples"}
                                                  </span>
                                                  <span
                                                    className={`material-symbols-outlined text-[14px] transition-transform duration-200 ${
                                                      expandedExamples[lesson.href] ? "rotate-180" : ""
                                                    }`}
                                                  >
                                                    expand_more
                                                  </span>
                                                </button>
                                              );
                                  const exerciseControl = hasExercise && (
                                                <button
                                                  type="button"
                                                  onClick={() => toggleExercise(lesson.href)}
                                                  data-curriculum-action={redesignedCurriculum ? "exercise" : undefined}
                                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                                                    expandedExercise[lesson.href]
                                                      ? "bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] shadow-xs"
                                                      : "bg-white dark:bg-[#1A1A1A] text-slate-700 dark:text-neutral-300 border border-slate-200 dark:border-[#2C2C2C] hover:border-teal-400 dark:hover:border-[#00D2B4]/50 hover:text-teal-700 dark:hover:text-[#00D2B4]"
                                                  }`}
                                                  aria-expanded={!!expandedExercise[lesson.href]} aria-controls={redesignedCurriculum ? `${detailId}-exercise` : undefined}
                                                >
                                                  <span className={`material-symbols-outlined text-[15px] ${expandedExercise[lesson.href] ? "text-white dark:text-[#0F172A]" : "text-teal-600 dark:text-[#00D2B4]"}`}>
                                                    assignment
                                                  </span>
                                                  <span>
                                                    {lesson.exerciseTitle || "Exercise"} ({lesson.questionCount} {lesson.questionCount === 1 ? "Question" : "Questions"})
                                                  </span>
                                                  <span
                                                    className={`material-symbols-outlined text-[14px] transition-transform duration-200 ${
                                                      expandedExercise[lesson.href] ? "rotate-180" : ""
                                                    }`}
                                                  >
                                                    expand_more
                                                  </span>
                                                </button>
                                              );
                                  const solverLink = hasExercise && !redesignedCurriculum && (
                                              <Link
                                                href={`${lesson.href}?tab=exercise`}
                                                prefetch={false}
                                                className="group/solve inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-neutral-400 hover:text-teal-600 dark:hover:text-[#00D2B4] transition-colors"
                                              >
                                                <span>Solve in interactive solver</span>
                                                <span className="material-symbols-outlined text-[12px] transition-transform group-hover/solve:translate-x-0.5">
                                                  arrow_forward
                                                </span>
                                              </Link>
                                            );
                                  const ExampleList = redesignedCurriculum ? "ul" : "div";
                                  const exampleDrawer = hasExamples && (redesignedCurriculum || expandedExamples[lesson.href]) && (
                                            <div id={redesignedCurriculum ? `${detailId}-examples` : undefined} hidden={redesignedCurriculum && !expandedExamples[lesson.href]} data-curriculum-drawer={redesignedCurriculum ? "example" : undefined} className="mt-2.5 p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#101010] border border-amber-400/40 dark:border-amber-500/30 shadow-xs space-y-2.5 animate-in fade-in-50 duration-150">
                                              <div className={`flex items-center ${redesignedCurriculum ? "justify-end" : "justify-between"} pb-2 border-b border-slate-100 dark:border-[#202020]`}>
                                                {!redesignedCurriculum && <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                                  <span className="material-symbols-outlined text-amber-500 text-sm">menu_book</span>
                                                  Worked Examples Walkthrough
                                                </span>}
                                                <Link
                                                  href={`${lesson.href}?tab=examples`}
                                                  prefetch={false}
                                                  className="text-[11px] font-mono font-medium text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                                                >
                                                  <span>View full solutions</span>
                                                  <span className="material-symbols-outlined text-[11px]">open_in_new</span>
                                                </Link>
                                              </div>
                                              <ExampleList className={redesignedCurriculum ? styles.exampleList : "grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin"}>
                                                {lesson.examples && lesson.examples.length > 0 ? (
                                                  lesson.examples.map((ex, exIdx) => {
                                                    const exampleKey = `${lesson.href}-ex-${ex.id}-${exIdx}`;
                                                    const exampleLink = <Link
                                                      key={exampleKey}
                                                      data-curriculum-item={redesignedCurriculum ? "example" : undefined}
                                                      href={`${lesson.href}?tab=examples#${ex.id}`}
                                                      prefetch={false}
                                                      className="group/ex flex items-start gap-2 p-2 rounded-lg bg-slate-50/70 dark:bg-[#181818] border border-slate-100 dark:border-[#242424] hover:border-amber-400/50 hover:bg-amber-50/30 dark:hover:bg-amber-950/20 transition-all text-xs text-slate-700 dark:text-neutral-300"
                                                    >
                                                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300">
                                                        {ex.label || "Ex"}
                                                      </span>
                                                      <span className="leading-snug line-clamp-2">
                                                        {renderMathText(ex.title || ex.label)}
                                                      </span>
                                                    </Link>;
                                                    return redesignedCurriculum ? <li key={exampleKey}>{exampleLink}</li> : exampleLink;
                                                  })
                                                ) : (redesignedCurriculum ? (
                                                  <li><Link href={`${lesson.href}?tab=examples`} prefetch={false} className="text-sm text-slate-600 hover:underline">Explore worked examples walkthrough</Link></li>
                                                ) : (
                                                  <Link href={`${lesson.href}?tab=examples`} prefetch={false} className="text-xs text-slate-500 hover:underline">Explore worked examples walkthrough</Link>
                                                ))}
                                              </ExampleList>
                                            </div>
                                          );
                                  const ExerciseList = redesignedCurriculum ? "ul" : "div";
                                  const exerciseDrawer = hasExercise && (redesignedCurriculum || expandedExercise[lesson.href]) && (
                                            <div id={redesignedCurriculum ? `${detailId}-exercise` : undefined} hidden={redesignedCurriculum && !expandedExercise[lesson.href]} data-curriculum-drawer={redesignedCurriculum ? "exercise" : undefined} className="mt-2.5 p-3.5 sm:p-4 rounded-xl bg-white dark:bg-[#101010] border border-slate-200/90 dark:border-[#282828] shadow-xs space-y-3 animate-in fade-in-50 duration-150">
                                              {!redesignedCurriculum && <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#202020]">
                                                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                                  <span className="material-symbols-outlined text-teal-600 dark:text-[#00D2B4] text-sm">quiz</span>
                                                  {lesson.exerciseTitle || "Textbook Exercise"} Questions
                                                </span>
                                                {!redesignedCurriculum && <Link
                                                  href={`${lesson.href}?tab=exercise`}
                                                  prefetch={false}
                                                  className="text-[11px] font-mono font-medium text-teal-600 dark:text-[#00D2B4] hover:underline flex items-center gap-1"
                                                >
                                                  <span>Launch interactive solver</span>
                                                  <span className="material-symbols-outlined text-[11px]">arrow_forward</span>
                                                </Link>}
                                              </div>}

                                              {/* Legacy views keep the original quick-jump controls; the approved public list already has direct numbered links. */}
                                              {!redesignedCurriculum && lesson.questions && lesson.questions.length > 0 && (
                                                <div>
                                                  <div className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                                                    Jump to question
                                                  </div>
                                                  <div className="flex flex-wrap gap-1.5">
                                                    {lesson.questions.map((q, qIdx) => (
                                                      <Link
                                                        key={`${lesson.href}-chip-${q.number}-${qIdx}`}
                                                        data-curriculum-chip={redesignedCurriculum ? "exercise" : undefined}
                                                        href={`${lesson.href}?tab=exercise&q=${q.number}`}
                                                        prefetch={false}
                                                        className="inline-flex items-center justify-center min-w-[28px] h-7 px-2 rounded-md font-mono text-xs font-medium bg-slate-100 dark:bg-[#1E1E1E] text-slate-700 dark:text-slate-300 hover:bg-[#0F172A] hover:text-white dark:hover:bg-[#00D2B4] dark:hover:text-black transition-colors"
                                                        title={`Go to Question ${q.number}`}
                                                      >
                                                        Q{q.number}
                                                      </Link>
                                                    ))}
                                                  </div>
                                                </div>
                                              )}

                                              {/* Question List */}
                                              <ExerciseList className={redesignedCurriculum ? styles.exerciseList : "space-y-1.5 max-h-64 overflow-y-auto pr-1 scrollbar-thin divide-y divide-slate-100 dark:divide-[#1C1C1C]"}>
                                                {lesson.questions && lesson.questions.length > 0 ? (
                                                  lesson.questions.map((q, qIdx) => {
                                                    const questionKey = `${lesson.href}-q-${q.number}-${qIdx}`;
                                                    const questionLink = <Link
                                                      key={questionKey}
                                                      data-curriculum-item={redesignedCurriculum ? "exercise" : undefined}
                                                      href={`${lesson.href}?tab=exercise&q=${q.number}`}
                                                      prefetch={false}
                                                      className="group/q flex items-start gap-2.5 pt-2 pb-1.5 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-[#161616] transition-colors"
                                                    >
                                                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 dark:bg-[#222] text-slate-700 dark:text-slate-300 group-hover/q:bg-teal-500/10 group-hover/q:text-teal-700 dark:group-hover/q:text-[#00D2B4]">
                                                        Q{q.number}
                                                      </span>
                                                      <div className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed min-w-0 flex-1">
                                                        {renderMathText(q.statement)}
                                                      </div>
                                                      {!redesignedCurriculum && <span className="material-symbols-outlined text-[13px] text-slate-300 dark:text-neutral-600 group-hover/q:text-teal-600 dark:group-hover/q:text-[#00D2B4] group-hover/q:translate-x-0.5 transition-all shrink-0 mt-0.5">arrow_forward</span>}
                                                    </Link>;
                                                    return redesignedCurriculum ? <li key={questionKey}>{questionLink}</li> : questionLink;
                                                  })
                                                ) : (redesignedCurriculum ? (
                                                  <li><Link href={`${lesson.href}?tab=exercise`} prefetch={false} className="text-sm text-slate-600 hover:underline">Open Practice</Link></li>
                                                ) : (
                                                  <Link href={`${lesson.href}?tab=exercise`} prefetch={false} className="text-xs text-slate-500 hover:underline">Solve textbook exercise</Link>
                                                ))}
                                              </ExerciseList>
                                            </div>
                                          );
                                  return (
                                    <>
                                      {subtopics.length > 0 && (
                                        <div className={`mt-3 ml-8 sm:ml-9 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 ${redesignedCurriculum ? styles.subtopicGroup : ""}`}>
                                          {redesignedCurriculum && <p className="col-span-full mb-1 text-[11px] uppercase tracking-widest font-bold text-slate-500 dark:text-slate-400">Topics in this lesson</p>}
                                          <div className="pl-3.5 border-l-2 border-slate-200/80 dark:border-neutral-800 space-y-1 py-0.5">
                                            {col1.map((sub, idx) => renderSubItem(sub, idx))}
                                          </div>
                                          {col2.length > 0 && (
                                            <div className="pl-3.5 border-l-2 border-slate-200/80 dark:border-neutral-800 space-y-1 py-0.5">
                                              {col2.map((sub, idx) => renderSubItem(sub, mid + idx))}
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {/* Dedicated Footer Strip: Worked Examples & Textbook Practice */}
                                      {(hasExamples || hasExercise) && (
                                        <div className={`mt-3.5 pt-3 border-t border-slate-100 dark:border-[#1E1E1E] ml-8 sm:ml-9 ${redesignedCurriculum ? styles.practiceGroup : ""}`}>
                                          {redesignedCurriculum && <p className="mb-2 text-[11px] uppercase tracking-widest font-bold text-slate-500 dark:text-slate-400">Examples & practice</p>}
                                          {redesignedCurriculum ? (
                                            <div className={styles.controls}>
                                              {hasExamples && <div className={styles.actionGroup}>{exampleControl}{exampleDrawer}</div>}
                                              {hasExercise && <div className={styles.actionGroup}>{exerciseControl}{exerciseDrawer}</div>}
                                              {solverLink}
                                            </div>
                                          ) : (
                                            <>
                                              <div className="rounded-xl bg-slate-50/80 dark:bg-[#141414] border border-slate-200/60 dark:border-[#222222] p-2 sm:px-3 flex flex-wrap items-center justify-between gap-2.5">
                                                <div className="flex flex-wrap items-center gap-2">{exampleControl}{exerciseControl}</div>
                                                {solverLink}
                                              </div>
                                              {exampleDrawer}{exerciseDrawer}
                                            </>
                                          )}
                                        </div>
                                      )}
                                    </>
                                  );
                                })()}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-white dark:bg-[#0D0D0D] rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] p-12 text-center text-sm text-slate-500 dark:text-slate-400 font-mono shadow-2xs">
                      {copy.emptyMessage}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* =========================================================================
              3C. BOTTOM: CLEAN EDITORIAL BASELINE (Simple & Uncluttered)
             ========================================================================= */}
          <div className="shrink-0 h-9 sm:h-10 bg-white/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md border-t border-slate-200/70 dark:border-[#1F1F1F] px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs">
            {/* Left: Quiet Context / Brand Signature */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Theory of Intelligence
              </span>
              <span className="text-slate-300 dark:text-slate-700">/</span>
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                {subjectKicker}
              </span>
            </div>

            {/* Right: Clean Muted Links & Copyright */}
            <div className="flex items-center gap-4 text-[11px] text-slate-400 dark:text-slate-500 shrink-0 pr-28 sm:pr-32 font-mono">
              <Link
                href="/about"
                className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                About
              </Link>
              <Link
                href="/academy/exam-prep"
                className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                Past Papers
              </Link>
              <Link
                href="/privacy"
                className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                Privacy
              </Link>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
              <span className="hidden sm:inline text-[10.5px]">
                © {new Date().getFullYear()}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
