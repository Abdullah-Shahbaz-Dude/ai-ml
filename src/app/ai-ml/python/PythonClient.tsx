"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { AcademyTopicMeta } from "@/lib/content/academy";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";
import type { LearnVideosFile } from "@/lib/content/learnVideos";
import CourseSyllabusView from "../components/CourseSyllabusView";
import type {
  CourseExtraKind,
  CourseExtrasFile,
} from "@/lib/content/courseExtrasTypes";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import {
  advancedLearnTopics,
  basicLearnTopics,
  basicLessonHref,
  intermediateLearnTopics,
  learnLessonHref,
} from "@/lib/content/learnPython";
import { buildPythonSyllabusTracks } from "./pythonSyllabusData";

type Props = {
  view: AcademyIndexView;
  learnTopics: LearnTopicMeta[];
  academyTopics: AcademyTopicMeta[];
  videos?: LearnVideosFile | null;
  extras?: CourseExtrasFile | null;
};

export default function PythonClient({
  view,
  learnTopics,
  academyTopics: _academyTopics,
  videos = null,
  extras = null,
}: Props) {
  const [activeTab, setActiveTab] = useState<
    "basic" | "intermediate" | "advanced"
  >("basic");
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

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

  const basic = basicLearnTopics(learnTopics);
  const intermediate = intermediateLearnTopics(learnTopics);
  const advanced = advancedLearnTopics(learnTopics);

  const totalLessons = basic.length + intermediate.length + advanced.length;

  const activeLessons =
    activeTab === "basic"
      ? basic.map((t, i) => ({
          label: `LESSON ${i + 1}`,
          title: t.frontmatter.title || t.slug,
          href: basicLessonHref(t.slug),
        }))
      : activeTab === "intermediate"
        ? intermediate.map((t, i) => ({
            label: `LESSON ${i + 1}`,
            title: t.frontmatter.title || t.slug,
            href: learnLessonHref(t.frontmatter.category ?? "", t.slug),
          }))
        : advanced.map((t, i) => ({
            label: `LESSON ${i + 1}`,
            title: t.frontmatter.title || t.slug,
            href: learnLessonHref(t.frontmatter.category ?? "", t.slug),
          }));

  const isLessonDone = (href: string) => {
    const slug = href.split("/").pop() || "";
    return !!(completedMap[slug] || completedMap[href]);
  };

  const allLessons = [
    ...basic.map((t) => ({ href: basicLessonHref(t.slug) })),
    ...intermediate.map((t) => ({
      href: learnLessonHref(t.frontmatter.category ?? "", t.slug),
    })),
    ...advanced.map((t) => ({
      href: learnLessonHref(t.frontmatter.category ?? "", t.slug),
    })),
  ];
  const totalCompleted = allLessons.filter((l) => isLessonDone(l.href)).length;
  const overallPercent =
    totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

  const showLecturesGallery = view === "lectures" && videos != null;
  const showSyllabus = view === "syllabus";
  const showExtras = isCourseExtraKind(view);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (view as CourseExtraKind)
    : null;

  const syllabusTracks = buildPythonSyllabusTracks(learnTopics);
  const baseHref = "/ai-ml/python";

  const firstUncompleted = allLessons.find((l) => !isLessonDone(l.href));
  const resumeHref =
    firstUncompleted?.href ||
    (basic[0]
      ? basicLessonHref(basic[0].slug)
      : "/ai-ml/python/basic/introduction-to-python-programming");

  return (
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL TRACK HERO (HOMEPAGE & HUB ALIGNED)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Breadcrumb Pill */}

            {/* Massive Bold Headlines (Exact Homepage Structure: 3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
                Master
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>Python</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  architecture.
                </span>
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9]">
                From First Principles.
              </h1>
            </div>

            {/* Asymmetric Subtitle & Action Grid (Matching Homepage Line-for-Line) */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 leading-snug max-w-2xl font-sans">
                  From CPython heap allocations and PyObject pointers to
                  vectorized numerical compute, OOP dunder protocols, and
                  PyTorch tensor foundations.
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
                {totalLessons}
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Interactive Lessons
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                3 Tiers
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Basic • Inter • Adv
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                100%
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                In-Browser Pyodide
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

            {/* Common Level Filter Switcher */}
            {!showSyllabus ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F172A]">
                    {activeTab === "basic"
                      ? "Basic Level · Computational Bedrock"
                      : activeTab === "intermediate"
                        ? "Intermediate Level · Object Architecture"
                        : "Advanced Level · Metaprogramming & ML"}
                  </h2>
                  <p className="text-sm font-medium text-slate-600 mt-1 font-sans">
                    {activeLessons.length} Lessons •{" "}
                    {activeTab === "basic"
                      ? "Variables, control flow, functions, memory layout, and fundamental data structures"
                      : activeTab === "intermediate"
                        ? "Object-oriented design, encapsulation, dunder protocols, inheritance, and file I/O"
                        : "Decorators, generators, type hints, async concurrency, and high-performance ML pipelines"}
                  </p>
                </div>

                {/* Segmented Level Selector */}
                <div
                  className="inline-flex items-center rounded-xl bg-slate-200/70 p-1.5 text-xs font-semibold text-slate-700 shrink-0 shadow-2xs"
                  role="tablist"
                  aria-label="Course level"
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab("basic")}
                    className={
                      activeTab === "basic"
                        ? "rounded-lg bg-[#0F172A] px-4 py-2 font-bold text-white shadow-xs transition-all cursor-pointer border-0"
                        : "rounded-lg px-4 py-2 transition-all text-slate-700 hover:text-[#0F172A] hover:bg-white/60 cursor-pointer border-0"
                    }
                  >
                    Basic ({basic.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("intermediate")}
                    className={
                      activeTab === "intermediate"
                        ? "rounded-lg bg-[#0F172A] px-4 py-2 font-bold text-white shadow-xs transition-all cursor-pointer border-0"
                        : "rounded-lg px-4 py-2 transition-all text-slate-700 hover:text-[#0F172A] hover:bg-white/60 cursor-pointer border-0"
                    }
                  >
                    Intermediate ({intermediate.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("advanced")}
                    className={
                      activeTab === "advanced"
                        ? "rounded-lg bg-[#0F172A] px-4 py-2 font-bold text-white shadow-xs transition-all cursor-pointer border-0"
                        : "rounded-lg px-4 py-2 transition-all text-slate-700 hover:text-[#0F172A] hover:bg-white/60 cursor-pointer border-0"
                    }
                  >
                    Advanced ({advanced.length})
                  </button>
                </div>
              </div>
            ) : null}

            {/* 1. Curriculum View (Clean Editorial Rows) */}
            {view === "theory" ? (
              <div className="divide-y divide-slate-200/80 bg-white rounded-2xl shadow-2xs border border-slate-200/60 p-2 sm:p-4">
                {activeLessons.map((lesson, idx) => {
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

            {/* 2. Video Lectures View */}
            {showLecturesGallery ? (
              <div className="space-y-4">
                <div className="divide-y divide-slate-200/80 bg-white rounded-2xl shadow-2xs border border-slate-200/60 p-2 sm:p-4">
                  {activeLessons.map((lesson, idx) => {
                    const numStr = String(idx + 1).padStart(2, "0");
                    const videoKey = lesson.href.replace(
                      /^\/ai-ml\/python\//,
                      "",
                    );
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
                      className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-[#0F172A] hover:underline"
                    >
                      <span className="material-symbols-outlined text-base text-[#00D2B4]">
                        smart_display
                      </span>
                      <span>
                        View All Lectures on Theory of Intelligence YouTube Channel
                      </span>
                      <span className="material-symbols-outlined text-sm">
                        open_in_new
                      </span>
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* 3. Course Resources View */}
            {showExtras ? (
              <div className="divide-y divide-slate-200/80 bg-white rounded-2xl shadow-2xs border border-slate-200/60 p-2 sm:p-4">
                {(extras?.items ?? []).length > 0 ? (
                  (extras?.items ?? []).map((item, idx) => {
                    const numStr = String(idx + 1).padStart(2, "0");
                    const available =
                      item.status === "available" && Boolean(item.href);
                    return (
                      <a
                        key={item.href || idx}
                        href={item.href || "#"}
                        target={
                          item.href?.startsWith("http") ? "_blank" : undefined
                        }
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
                description="An unbroken learning path from foundational syntax through OOP architecture and advanced ML production systems."
                tracks={syllabusTracks}
                continuous={true}
              />
            ) : null}
          </div>
        </section>

        {/* =========================================================================
            4. IN-BROWSER PYODIDE WORKSTATION CALLOUT (MATCHING HOMEPAGE AI LAB)
           ========================================================================= */}
        <section className="bg-white py-16 sm:py-20 px-6 border-t border-slate-200/60">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-3xl bg-[#0F172A] p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-[#00D2B4] font-mono text-xs font-bold uppercase tracking-wider inline-block">
                  Interactive WebAssembly Environment
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Zero-Friction Python in the Browser.
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
                  Execute code examples, inspect PyObject heap representations,
                  and test algorithmic solutions directly in the browser via
                  Pyodide. No local compiler or virtual environment setup
                  required.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href={resumeHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] hover:bg-[#00baa0] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] shadow-md transition-all cursor-pointer"
                  >
                    <span>Launch First Lesson with Pyodide</span>
                    <span>→</span>
                  </Link>
                  <Link
                    href="/ai-lab"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all cursor-pointer"
                  >
                    <span>Explore 33+ Visual Labs</span>
                    <span className="text-[#00D2B4]">●</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
