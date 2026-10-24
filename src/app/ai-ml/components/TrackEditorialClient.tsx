"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import type {
  CourseExtraKind,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import CourseSyllabusView from "./CourseSyllabusView";
import type { SyllabusTrack } from "@/lib/content/syllabusFromModules";
import { syllabusTrackFromModules } from "@/lib/content/syllabusFromModules";
import type { CourseIndexModule } from "./CourseIndexClient";

export type TrackLesson = {
  label?: string;
  title: string;
  description?: string;
  href: string;
  badge?: string;
};

export type TrackCategory = {
  slug: string;
  label: string;
  description?: string;
  lessons: TrackLesson[];
};

export type TrackEditorialClientProps = {
  trackNum: string;
  trackBadge: string;
  headlineLine1: string;
  headlineLine2Main: string;
  headlineLine2Italic: string;
  headlineLine3?: string;
  subtitle: string;
  metrics: {
    stat1Value: string | number;
    stat1Label: string;
    stat2Value: string | number;
    stat2Label: string;
    stat3Value: string | number;
    stat3Label: string;
    stat4Label?: string;
  };
  baseHref: string;
  categories: TrackCategory[];
  defaultCategorySlug?: string;
  view?: AcademyIndexView;
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
  syllabusTracks?: SyllabusTrack[];
  workstationCallout?: {
    badge: string;
    title: string;
    description: string;
    primaryActionLabel: string;
    primaryActionHref: string;
    secondaryActionLabel?: string;
    secondaryActionHref?: string;
  };
};

export default function TrackEditorialClient({
  trackNum: _trackNum,
  trackBadge,
  headlineLine1,
  headlineLine2Main,
  headlineLine2Italic,
  headlineLine3 = "FROM FIRST PRINCIPLES.",
  subtitle,
  metrics,
  baseHref,
  categories,
  defaultCategorySlug,
  view = "theory",
  videos = null,
  extras = null,
  syllabusTracks: customSyllabusTracks,
  workstationCallout,
}: TrackEditorialClientProps) {
  const initialCategory =
    defaultCategorySlug || (categories.length > 0 ? categories[0].slug : "");
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(initialCategory);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (defaultCategorySlug && categories.some((c) => c.slug === defaultCategorySlug)) {
      setActiveCategorySlug(defaultCategorySlug);
    }
  }, [defaultCategorySlug, categories]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aiml_completed_lessons");
      if (saved) {
        setCompletedMap(JSON.parse(saved));
      }
    } catch {}

    const handleUpdate = () => {
      try {
        const saved = localStorage.getItem("aiml_completed_lessons");
        if (saved) {
          setCompletedMap(JSON.parse(saved));
        }
      } catch {}
    };
    window.addEventListener("aiml_lesson_progress_updated", handleUpdate);
    return () => {
      window.removeEventListener("aiml_lesson_progress_updated", handleUpdate);
    };
  }, []);

  // Update active category if categories change
  useEffect(() => {
    if (!categories.some((c) => c.slug === activeCategorySlug) && categories.length > 0) {
      setActiveCategorySlug(categories[0].slug);
    }
  }, [categories, activeCategorySlug]);

  const activeCategory = useMemo(() => {
    return (
      categories.find((c) => c.slug === activeCategorySlug) ||
      categories[0] || {
        slug: "",
        label: "",
        description: "",
        lessons: [],
      }
    );
  }, [categories, activeCategorySlug]);

  const allLessons = useMemo(() => {
    return categories.flatMap((c) => c.lessons);
  }, [categories]);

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

  const showLecturesGallery = view === "lectures" && videos != null;
  const showSyllabus = view === "syllabus";
  const showExtras = isCourseExtraKind(view);

  // Generate syllabus track from categories if not provided explicitly
  const syllabusTracks = useMemo(() => {
    if (customSyllabusTracks && customSyllabusTracks.length > 0) {
      return customSyllabusTracks;
    }
    const modules: CourseIndexModule[] = categories.map((cat, i) => ({
      numberLabel: String(i + 1).padStart(2, "0"),
      title: cat.label,
      lessons: cat.lessons.map((l, j) => ({
        label: l.label || `LESSON ${j + 1}`,
        title: l.title,
        href: l.href,
      })),
    }));
    return [
      syllabusTrackFromModules(modules, {
        id: "main",
        label: trackBadge,
        title: `${headlineLine1} ${headlineLine2Main}`,
        description: subtitle,
        phaseTitle: trackBadge,
      }),
    ];
  }, [customSyllabusTracks, categories, trackBadge, headlineLine1, headlineLine2Main, subtitle]);

  return (
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL TRACK HERO (HOMEPAGE & HUB ALIGNED)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Breadcrumb Context Pill */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 shadow-2xs">
              <span className="inline-block w-2 h-2 rounded-full bg-[#00D2B4]" />
              <span>{trackBadge}</span>
            </div>

            {/* Massive Bold Headlines (Exact Homepage Structure: 3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
                {headlineLine1}
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>{headlineLine2Main}</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  {headlineLine2Italic}
                </span>
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9]">
                {headlineLine3}
              </h1>
            </div>

            {/* Asymmetric Subtitle & Action Grid (Matching Homepage Line-for-Line) */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 leading-snug max-w-2xl font-sans">
                  {subtitle}
                </p>
              </div>

              {/* Action Buttons: Obsidian Pill + White Pill */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <Link
                  href={resumeHref}
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>
                    {totalCompleted > 0 ? "Resume Learning" : "Start Lesson 01"}
                  </span>
                  <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
                <a
                  href="#curriculum-lessons"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-all hover:bg-slate-50 shadow-sm active:scale-95 border-0 cursor-pointer"
                >
                  <span>Browse Lessons</span>
                  <span className="text-[#00D2B4] font-mono text-xs">↓</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR (CRISP WHITE WITH 4-DISCIPLINE ACCENTS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-white py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                {metrics.stat1Value}
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                {metrics.stat1Label}
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                {metrics.stat2Value}
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                {metrics.stat2Label}
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                {metrics.stat3Value}
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                {metrics.stat3Label}
              </div>
            </div>
            <div className="border-l-[3px] border-[#52C69D] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
                {overallPercent}%
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                {metrics.stat4Label || `${totalCompleted} / ${totalLessons} Completed`}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. CURRICULUM DIRECTORY & WORKSPACE AREA
           ========================================================================= */}
        <section
          id="curriculum-lessons"
          className="py-12 sm:py-20 px-6 bg-[#f7f9fb]"
        >
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Dashboard Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
              <Link
                href={baseHref}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  view === "theory"
                    ? "bg-[#0F172A] text-white shadow-xs font-bold border border-transparent"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    view === "theory" ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  format_list_bulleted
                </span>
                <span>Curriculum</span>
              </Link>
              <Link
                href={`${baseHref}?view=grid`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  view === "grid"
                    ? "bg-[#0F172A] text-white shadow-xs font-bold border border-transparent"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    view === "grid" ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  grid_view
                </span>
                <span>Module Grid</span>
              </Link>
              <Link
                href={`${baseHref}?view=lectures`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showLecturesGallery
                    ? "bg-[#0F172A] text-white shadow-xs font-bold border border-transparent"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    showLecturesGallery ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  smart_display
                </span>
                <span>Video Lectures</span>
              </Link>
              <Link
                href={`${baseHref}?view=resources`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showExtras
                    ? "bg-[#0F172A] text-white shadow-xs font-bold border border-transparent"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    showExtras ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  folder_open
                </span>
                <span>Course Resources</span>
              </Link>
              <Link
                href={`${baseHref}?view=syllabus`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showSyllabus
                    ? "bg-[#0F172A] text-white shadow-xs font-bold border border-transparent"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    showSyllabus ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  route
                </span>
                <span>Continuous Syllabus</span>
              </Link>
            </div>

            {/* Common Category Filter Switcher */}
            {!showSyllabus && categories.length > 1 ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-6">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F172A]">
                      {activeCategory.label}
                    </h2>
                    {/* Inline view toggle between List and Grid */}
                    <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-200/80 border border-slate-200 text-xs font-mono">
                      <Link
                        href={baseHref}
                        scroll={false}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                          view === "theory"
                            ? "bg-white text-[#0F172A] font-bold shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Curriculum List View"
                      >
                        <span className="material-symbols-outlined text-sm">format_list_bulleted</span>
                        <span>List</span>
                      </Link>
                      <Link
                        href={`${baseHref}?view=grid`}
                        scroll={false}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
                          view === "grid"
                            ? "bg-white text-[#0F172A] font-bold shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                        title="Module Grid View"
                      >
                        <span className="material-symbols-outlined text-sm">grid_view</span>
                        <span>Grid</span>
                      </Link>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
                    {activeCategory.description ||
                      `Master ${activeCategory.lessons.length} core units from mathematical and algorithmic foundations.`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-200/70 p-1.5 text-xs font-mono">
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setActiveCategorySlug(cat.slug)}
                      className={
                        activeCategorySlug === cat.slug
                          ? "rounded-lg bg-[#0F172A] px-4 py-2 font-bold text-white shadow-xs transition-all cursor-pointer border-0"
                          : "rounded-lg px-4 py-2 transition-all text-slate-700 hover:text-[#0F172A] hover:bg-white/60 cursor-pointer border-0"
                      }
                    >
                      {cat.label} ({cat.lessons.length})
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 1. Curriculum View (Clean Editorial Rows) */}
            {view === "theory" ? (
              <div className="divide-y divide-slate-200/80 bg-white rounded-2xl shadow-2xs border border-slate-200/60 p-2 sm:p-4">
                {activeCategory.lessons.map((lesson, idx) => {
                  const numStr = String(idx + 1).padStart(2, "0");
                  const isDone = isLessonDone(lesson.href);

                  return (
                    <Link
                      key={lesson.href}
                      href={lesson.href}
                      className={`group flex items-center justify-between py-4 px-4 sm:px-6 transition-all rounded-xl hover:pl-7 ${
                        isDone ? "hover:bg-emerald-50/40" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-baseline gap-4 min-w-0 flex-1">
                        {isDone ? (
                          <span className="material-symbols-outlined text-[20px] font-bold text-emerald-600 transition-colors shrink-0 self-center">
                            check_circle
                          </span>
                        ) : (
                          <span className="text-sm font-mono font-bold text-slate-400 group-hover:text-[#0F172A] transition-colors shrink-0">
                            {numStr}
                          </span>
                        )}
                        <span
                          className={`text-base sm:text-lg transition-colors ${
                            isDone
                              ? "font-medium text-slate-800 group-hover:text-emerald-950"
                              : "font-semibold text-slate-800 group-hover:text-[#0F172A]"
                          }`}
                        >
                          {lesson.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200/60 font-mono">
                            <span className="material-symbols-outlined text-[13px]">
                              check
                            </span>
                            <span>Completed</span>
                          </span>
                        ) : null}
                        <span className="material-symbols-outlined text-slate-300 text-lg transition-transform group-hover:translate-x-1.5 group-hover:text-[#0F172A]">
                          arrow_forward
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : null}

            {/* 1.5. Module Grid View (Rich Interactive FirstPrinciples Cards) */}
            {view === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeCategory.lessons.map((lesson, idx) => {
                  const unitNum = `Unit ${String(idx + 1).padStart(2, "0")}`;
                  const isDone = isLessonDone(lesson.href);

                  // Hero Spotlight Card for Unit 01
                  if (idx === 0) {
                    return (
                      <Link
                        key={lesson.href}
                        href={lesson.href}
                        className="md:col-span-2 lg:col-span-2 relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#0F172A] p-8 sm:p-10 text-white shadow-xl group border border-slate-800 hover:border-[#00D2B4]/60 hover:-translate-y-1.5 transition-all duration-300"
                      >
                        <div className="z-10 max-w-xl">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#00D2B4]/15 border border-[#00D2B4]/30 text-[#00D2B4] font-mono text-xs font-bold uppercase tracking-wider">
                              {unitNum} · Foundation
                            </span>
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-mono font-bold text-emerald-400">
                                <span className="material-symbols-outlined text-[13px]">check</span>
                                <span>Completed</span>
                              </span>
                            ) : (
                              <span className="text-xs font-mono text-slate-400">
                                Primary Starting Point
                              </span>
                            )}
                          </div>
                          <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug mb-3 text-white group-hover:text-[#00D2B4] transition-colors">
                            {lesson.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-300 mb-8 line-clamp-2 leading-relaxed">
                            {lesson.description ||
                              "Master core foundations, empirical risk formulations, and hypothesis spaces."}
                          </p>
                          <div className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] shadow-md group-hover:bg-[#00baa0] transition-all">
                            <span>Launch Unit Lesson</span>
                            <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
                              arrow_forward
                            </span>
                          </div>
                        </div>
                        <div className="absolute -bottom-8 -right-8 opacity-10 transition-transform duration-500 group-hover:scale-110 pointer-events-none">
                          <span className="material-symbols-outlined text-[200px] text-[#00D2B4]">
                            hub
                          </span>
                        </div>
                      </Link>
                    );
                  }

                  // Wide Card for Unit 02
                  if (idx === 1) {
                    return (
                      <Link
                        key={lesson.href}
                        href={lesson.href}
                        className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 p-8 text-white shadow-lg group border border-slate-800 hover:border-[#00D2B4]/50 hover:-translate-y-1.5 transition-all duration-300"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-teal-400 font-mono text-[11px] font-bold uppercase tracking-wider">
                              {unitNum}
                            </span>
                            {isDone ? (
                              <span className="material-symbols-outlined text-emerald-400 text-lg">
                                check_circle
                              </span>
                            ) : (
                              <span className="text-xs font-mono text-slate-400">Core Track</span>
                            )}
                          </div>
                          <h3 className="text-xl font-bold leading-snug text-white mb-2 group-hover:text-[#00D2B4] transition-colors">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                            {lesson.description ||
                              "Deep dive into algorithmic mechanisms, training loops, and loss convergence."}
                          </p>
                        </div>
                        <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono font-bold text-[#00D2B4]">
                          <span>Open Module Unit</span>
                          <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
                            arrow_forward
                          </span>
                        </div>
                      </Link>
                    );
                  }

                  // Featured Mastery for Unit 03 & 04
                  if (idx === 2 || idx === 3) {
                    return (
                      <Link
                        key={lesson.href}
                        href={lesson.href}
                        className="relative flex flex-col justify-between rounded-3xl bg-white p-7 shadow-2xs border border-slate-200/90 group hover:border-[#00D2B4] hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200/50 text-[#008272] font-mono text-[11px] font-bold uppercase tracking-wider">
                              {unitNum}
                            </span>
                            <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center text-[#008272] group-hover:scale-110 transition-transform">
                              <span className="material-symbols-outlined text-base">
                                auto_awesome
                              </span>
                            </div>
                          </div>
                          <h3 className="text-lg font-bold text-[#0F172A] mb-2 leading-snug group-hover:text-[#008272] transition-colors">
                            {lesson.title}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                            {lesson.description ||
                              "Rigorous mathematical formalisms, proofs, and edge case behaviors."}
                          </p>
                        </div>
                        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-bold text-[#008272]">
                          <span>Read First Principles</span>
                          <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">
                            arrow_forward
                          </span>
                        </div>
                      </Link>
                    );
                  }

                  // Regular Card for all other units
                  return (
                    <Link
                      key={lesson.href}
                      href={lesson.href}
                      className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 transition-all duration-300 hover:border-[#00D2B4] hover:shadow-md hover:-translate-y-1.5 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono text-[11px] font-bold uppercase tracking-wider group-hover:bg-teal-50 group-hover:text-[#008272] transition-colors">
                            {unitNum}
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-teal-50 group-hover:text-[#008272] transition-colors">
                            <span className="material-symbols-outlined text-base">
                              menu_book
                            </span>
                          </div>
                        </div>
                        <h3 className="text-lg font-bold text-[#0F172A] mb-2 leading-snug group-hover:text-[#008272] transition-colors">
                          {lesson.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {lesson.description ||
                            "In-depth theoretical breakdown, code examples, and practice exercises."}
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-mono font-semibold text-slate-500 group-hover:text-[#0F172A]">
                        <span>Start Lesson</span>
                        <span className="material-symbols-outlined text-sm text-[#00D2B4] transition-transform group-hover:translate-x-1">
                          arrow_forward
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : null}

            {/* 2. Video Lectures View */}
            {showLecturesGallery ? (
              <div className="space-y-4">
                <div className="divide-y divide-slate-200/80 bg-white rounded-2xl shadow-2xs border border-slate-200/60 p-2 sm:p-4">
                  {activeCategory.lessons.map((lesson, idx) => {
                    const numStr = String(idx + 1).padStart(2, "0");
                    const videoKey = lesson.href.replace(new RegExp(`^${baseHref}/`), "");
                    const videoEntry = videos?.videos[videoKey];
                    const hasVideo = Boolean(videoEntry?.youtubeId);

                    return (
                      <Link
                        key={lesson.href}
                        href={`${lesson.href}?mode=video`}
                        className="group flex items-center justify-between py-4 px-4 sm:px-6 transition-all hover:bg-slate-50 rounded-xl hover:pl-7"
                      >
                        <div className="flex items-baseline gap-4 min-w-0 flex-1">
                          <span className="text-sm font-mono font-bold text-slate-400 group-hover:text-[#0F172A] transition-colors shrink-0">
                            {numStr}
                          </span>
                          <span className="text-base sm:text-lg font-medium text-slate-800 group-hover:text-[#0F172A] transition-colors">
                            {lesson.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0 ml-4">
                          {hasVideo ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 border border-indigo-200/60 font-mono">
                              <span className="material-symbols-outlined text-[13px]">
                                play_circle
                              </span>
                              <span>Available</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 font-mono">
                              <span>Video Mode</span>
                            </span>
                          )}
                          <span className="material-symbols-outlined text-slate-300 text-lg transition-transform group-hover:translate-x-1.5 group-hover:text-[#0F172A]">
                            arrow_forward
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {videos?.channelUrl ? (
                  <div className="pt-4 border-t border-slate-200 text-center">
                    <a
                      href={videos.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition shadow-2xs font-mono"
                    >
                      <span className="material-symbols-outlined text-base text-rose-600">
                        smart_display
                      </span>
                      <span>Explore Official YouTube Lecture Playlist</span>
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* 3. Course Resources View */}
            {showExtras ? (
              <div className="divide-y divide-slate-200/80 bg-white rounded-2xl shadow-2xs border border-slate-200/60 p-2 sm:p-4">
                {extras?.items && extras.items.length > 0 ? (
                  extras.items.map((item, idx) => {
                    const numStr = String(idx + 1).padStart(2, "0");
                    const available = Boolean(item.href);

                    return (
                      <a
                        key={item.href || idx}
                        href={item.href || "#"}
                        target={item.href?.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer"
                        className="group flex items-center justify-between py-4 px-4 sm:px-6 transition-all hover:bg-slate-50 rounded-xl hover:pl-7"
                      >
                        <div className="flex items-baseline gap-4 min-w-0 flex-1">
                          <span className="text-sm font-mono font-bold text-slate-400 group-hover:text-[#0F172A] transition-colors shrink-0">
                            {numStr}
                          </span>
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-base sm:text-lg font-medium text-slate-800 group-hover:text-[#0F172A] transition-colors">
                                {item.title}
                              </span>
                              {item.badge ? (
                                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 font-mono">
                                  {item.badge}
                                </span>
                              ) : null}
                              {!available ? (
                                <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 font-mono">
                                  Coming soon
                                </span>
                              ) : null}
                            </div>
                            {item.description ? (
                              <p className="text-xs text-slate-500 line-clamp-1">
                                {item.description}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-slate-300 text-lg transition-transform group-hover:translate-x-1.5 group-hover:text-[#0F172A] shrink-0 ml-4">
                          arrow_forward
                        </span>
                      </a>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-sm text-slate-500">
                    No extra resources published for this level yet.
                  </div>
                )}
              </div>
            ) : null}

            {/* 4. Continuous Syllabus View */}
            {showSyllabus ? (
              <CourseSyllabusView
                title="Continuous Learning Syllabus & Roadmap"
                description={`An unbroken learning roadmap for ${headlineLine2Main} from foundational principles to advanced production systems.`}
                tracks={syllabusTracks}
                continuous={true}
              />
            ) : null}
          </div>
        </section>

        {/* =========================================================================
            4. IN-BROWSER WORKSTATION CALLOUT (MATCHING HOMEPAGE AI LAB)
           ========================================================================= */}
        {workstationCallout ? (
          <section className="bg-white py-16 sm:py-20 px-6 border-t border-slate-200/60">
            <div className="mx-auto max-w-7xl">
              <div className="rounded-3xl bg-[#0F172A] p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10 max-w-2xl space-y-4">
                  <span className="px-3 py-1 rounded-full bg-slate-800 text-[#00D2B4] font-mono text-xs font-bold uppercase tracking-wider inline-block">
                    {workstationCallout.badge}
                  </span>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {workstationCallout.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
                    {workstationCallout.description}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <Link
                      href={workstationCallout.primaryActionHref}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] hover:bg-[#00baa0] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] shadow-md transition-all cursor-pointer"
                    >
                      <span>{workstationCallout.primaryActionLabel}</span>
                      <span>→</span>
                    </Link>
                    {workstationCallout.secondaryActionHref ? (
                      <Link
                        href={workstationCallout.secondaryActionHref}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all cursor-pointer"
                      >
                        <span>{workstationCallout.secondaryActionLabel || "Explore 33+ Visual Labs"}</span>
                        <span className="text-[#00D2B4]">●</span>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
