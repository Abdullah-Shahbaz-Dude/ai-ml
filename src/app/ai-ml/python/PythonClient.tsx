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
  const [activeTab, setActiveTab] = useState<"basic" | "intermediate" | "advanced">("basic");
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
    ...intermediate.map((t) => ({ href: learnLessonHref(t.frontmatter.category ?? "", t.slug) })),
    ...advanced.map((t) => ({ href: learnLessonHref(t.frontmatter.category ?? "", t.slug) })),
  ];
  const totalCompleted = allLessons.filter((l) => isLessonDone(l.href)).length;
  const overallPercent = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

  const showLecturesGallery = view === "lectures" && videos != null;
  const showSyllabus = view === "syllabus";
  const showExtras = isCourseExtraKind(view);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (view as CourseExtraKind)
    : null;

  const syllabusTracks = buildPythonSyllabusTracks(learnTopics);
  const baseHref = "/ai-ml/python";

  return (
    <div className="w-full flex-1 min-h-0 bg-[#f7f9fb] pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Simple, Clean Editorial Course Header */}
        <div className="space-y-3 pb-6 border-b border-slate-200">
          <Link
            href="/ai-ml"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F172A] transition-colors"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>All AI/ML Courses</span>
          </Link>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
            Python for AI & Machine Learning
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            Master modern Python from first principles to production ML systems. Learn syntax, OOP architecture, concurrency, and PyTorch foundations with in-browser execution.
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 pt-1">
            <span>{totalLessons} Lessons</span>
            <span>•</span>
            <span>3 Skill Tiers (Basic, Intermediate, Advanced)</span>
            <span>•</span>
            <span>In-Browser Pyodide Execution</span>
          </div>

          {/* Interactive Course Progress Bar */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00D2B4] text-[18px]">
                  school
                </span>
                <span className="font-bold text-slate-800">
                  Course Progress
                </span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500 font-medium">
                  {totalCompleted} of {totalLessons} Lessons Completed
                </span>
              </div>
              <span className="font-bold font-mono text-[#0F172A] bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {overallPercent}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0F172A] via-[#00D2B4] to-[#00D2B4] transition-all duration-500 ease-out"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          <Link
            href={baseHref}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              view === "theory"
                ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-transparent"
                : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-100"
            }`}
          >
            <span className={`material-symbols-outlined text-base ${view === "theory" ? "text-[#00D2B4]" : "text-slate-500"}`}>format_list_bulleted</span>
            <span>Curriculum</span>
          </Link>
          <Link
            href={`${baseHref}?view=lectures`}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              showLecturesGallery
                ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-transparent"
                : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-100"
            }`}
          >
            <span className={`material-symbols-outlined text-base ${showLecturesGallery ? "text-[#00D2B4]" : "text-slate-500"}`}>smart_display</span>
            <span>Video Lectures</span>
          </Link>
          <Link
            href={`${baseHref}?view=resources`}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              showExtras
                ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-transparent"
                : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-100"
            }`}
          >
            <span className={`material-symbols-outlined text-base ${showExtras ? "text-[#00D2B4]" : "text-slate-500"}`}>folder_open</span>
            <span>Course Resources</span>
          </Link>
          <Link
            href={`${baseHref}?view=syllabus`}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
              showSyllabus
                ? "bg-[#0F172A] text-white shadow-2xs font-bold border border-transparent"
                : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-100"
            }`}
          >
            <span className={`material-symbols-outlined text-base ${showSyllabus ? "text-[#00D2B4]" : "text-slate-500"}`}>route</span>
            <span>Continuous Syllabus</span>
          </Link>
        </div>

        {/* Common Level Filter Switcher (Curriculum, Lectures, Resources) */}
        {!showSyllabus ? (
          <div className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {activeTab === "basic"
                  ? "Basic Level"
                  : activeTab === "intermediate"
                    ? "Intermediate Level"
                    : "Advanced Level"}
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                {activeLessons.length} Lessons •{" "}
                {activeTab === "basic"
                  ? "Variables, control flow, functions, and fundamental data structures"
                  : activeTab === "intermediate"
                    ? "Object-oriented design, encapsulation, inheritance, file I/O, and error handling"
                    : "Decorators, generators, type hints, async concurrency, and ML data pipelines"}
              </p>
            </div>

            {/* Segmented Level Selector */}
            <div
              className="inline-flex items-center rounded-lg bg-slate-100 p-1 text-xs font-semibold text-slate-600 shrink-0"
              role="tablist"
              aria-label="Course level"
            >
              <button
                type="button"
                onClick={() => setActiveTab("basic")}
                className={
                  activeTab === "basic"
                    ? "rounded-md bg-[#0F172A] px-3.5 py-1.5 font-bold text-white shadow-xs transition-all"
                    : "rounded-md px-3.5 py-1.5 transition-all text-slate-600 hover:text-[#0F172A]"
                }
              >
                Basic ({basic.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("intermediate")}
                className={
                  activeTab === "intermediate"
                    ? "rounded-md bg-[#0F172A] px-3.5 py-1.5 font-bold text-white shadow-xs transition-all"
                    : "rounded-md px-3.5 py-1.5 transition-all text-slate-600 hover:text-[#0F172A]"
                }
              >
                Intermediate ({intermediate.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("advanced")}
                className={
                  activeTab === "advanced"
                    ? "rounded-md bg-[#0F172A] px-3.5 py-1.5 font-bold text-white shadow-xs transition-all"
                    : "rounded-md px-3.5 py-1.5 transition-all text-slate-600 hover:text-[#0F172A]"
                }
              >
                Advanced ({advanced.length})
              </button>
            </div>
          </div>
        ) : null}

        {/* 1. Curriculum View (Clean Editorial Rows) */}
        {view === "theory" ? (
          <div className="divide-y divide-slate-200/80">
            {activeLessons.map((lesson, idx) => {
              const numStr = String(idx + 1).padStart(2, "0");
              const isDone = isLessonDone(lesson.href);

              return (
                <Link
                  key={lesson.href}
                  href={lesson.href}
                  className={`group flex items-center justify-between py-4 px-3 sm:px-4 transition-all rounded-lg hover:pl-5 ${
                    isDone
                      ? "hover:bg-emerald-50/40"
                      : "hover:bg-slate-100/60"
                  }`}
                >
                  <div className="flex items-baseline gap-4 min-w-0 flex-1">
                    {isDone ? (
                      <span className="material-symbols-outlined text-[17px] font-bold text-emerald-600 transition-colors shrink-0 self-center">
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
                          : "font-medium text-slate-800 group-hover:text-[#0F172A]"
                      }`}
                    >
                      {lesson.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 ml-4">
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200/60">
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

        {/* 2. Video Lectures View (Clean Editorial Rows, No Dropdowns or Cluttered Cards) */}
        {showLecturesGallery ? (
          <div className="space-y-4">
            <div className="divide-y divide-slate-200/80">
              {activeLessons.map((lesson, idx) => {
                const numStr = String(idx + 1).padStart(2, "0");
                const videoKey = lesson.href.replace(/^\/ai-ml\/python\//, "");
                const videoEntry = videos?.videos[videoKey];
                const hasVideo = Boolean(videoEntry?.youtubeId);

                return (
                  <Link
                    key={lesson.href}
                    href={`${lesson.href}?mode=video`}
                    className="group flex items-center justify-between py-4 px-3 sm:px-4 transition-all hover:bg-slate-100/60 rounded-lg hover:pl-5"
                  >
                    <div className="flex items-baseline gap-4 min-w-0 flex-1">
                      <span className="text-sm font-mono font-bold text-slate-400 group-hover:text-[#0F172A] transition-colors shrink-0">
                        {numStr}
                      </span>
                      <span className="text-base sm:text-lg font-medium text-slate-800 group-hover:text-[#0F172A] transition-colors">
                        {lesson.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      {hasVideo ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-white transition-colors">
                          <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">play_circle</span>
                          <span>Watch Video</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                          <span className="material-symbols-outlined text-[14px]">smart_display</span>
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
                  <span className="material-symbols-outlined text-base text-[#00D2B4]">smart_display</span>
                  <span>View All Lectures on FirstPrinciplesAI YouTube Channel</span>
                  <span className="material-symbols-outlined text-sm">open_in_new</span>
                </a>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* 3. Course Resources View (Clean Editorial Rows) */}
        {showExtras ? (
          <div className="divide-y divide-slate-200/80">
            {(extras?.items ?? []).length > 0 ? (
              (extras?.items ?? []).map((item, idx) => {
                const numStr = String(idx + 1).padStart(2, "0");
                const available = item.status === "available" && Boolean(item.href);
                return (
                  <a
                    key={item.href || idx}
                    href={item.href || "#"}
                    target={item.href?.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="group flex items-center justify-between py-4 px-3 sm:px-4 transition-all hover:bg-slate-100/60 rounded-lg hover:pl-5"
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
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {item.badge}
                            </span>
                          ) : null}
                          {!available ? (
                            <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                              Coming soon
                            </span>
                          ) : null}
                        </div>
                        {item.description ? (
                          <p className="text-xs text-slate-500 line-clamp-1">{item.description}</p>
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

        {/* 4. Continuous Syllabus View (Unbroken Roadmap Flow Across All Tiers) */}
        {showSyllabus ? (
          <CourseSyllabusView
            title="Continuous Learning Syllabus & Roadmap"
            description="An unbroken learning path from foundational syntax through OOP architecture and advanced ML production systems."
            tracks={syllabusTracks}
            continuous={true}
          />
        ) : null}
      </div>
    </div>
  );
}
