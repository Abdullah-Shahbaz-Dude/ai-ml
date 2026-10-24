"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { AcademyIndexView } from "@/lib/content/academyExercises";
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

export type CourseIndexLesson = {
  label: string;
  title: string;
  href: string;
  status?: "complete" | "play" | "locked";
  required?: boolean;
};

export type CourseIndexModule = {
  numberLabel: string;
  title: string;
  open?: boolean;
  lessons: CourseIndexLesson[];
};

type Props = {
  grade: string;
  subjectTitle: string;
  subjectKicker: string;
  modules: CourseIndexModule[];
  subjectSlug: string;
  activeView?: AcademyIndexView;
  videos?: AcademyVideosFile | null;
  extras?: CourseExtrasFile | null;
};

const VIEW_COPY: Record<
  AcademyIndexView,
  { title: string; description: string; emptyMessage?: string }
> = {
  theory: {
    title: "Theory Notes",
    description: "Chapter notes and conceptual explanations, aligned with textbook topics.",
    emptyMessage: "No theory notes are available for this course yet.",
  },
  exercise: {
    title: "Solved Exercises",
    description: "Step-by-step solutions to textbook exercise questions and numericals.",
    emptyMessage: "No exercises are available for this course yet.",
  },
  examples: {
    title: "Worked Examples",
    description: "Comprehensive step-by-step worked textbook examples.",
    emptyMessage: "No examples are available for this course yet.",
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
};

export default function AcademySubjectIndexClient({
  grade,
  subjectTitle,
  subjectKicker,
  modules,
  subjectSlug,
  activeView = "theory",
  videos = null,
  extras = null,
}: Props) {
  const baseHref = `/academy/${grade}/${subjectSlug}`;
  const isPhysics = subjectSlug === "physics";
  const showExerciseNav =
    isPhysics || subjectSlug === "math" || subjectSlug === "computer";
  const showExamplesNav = showExerciseNav;
  const copy = VIEW_COPY[activeView] || VIEW_COPY.theory;

  const [activeModuleIdx, setActiveModuleIdx] = useState<number>(0);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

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

  const showLecturesGallery =
    activeView === "lectures" && videos != null && modules.length > 0;
  const showSyllabus = activeView === "syllabus";
  const showExtras = isCourseExtraKind(activeView);
  const extrasKind: CourseExtraKind | null = showExtras
    ? (activeView as CourseExtraKind)
    : null;

  const activeModule = modules[activeModuleIdx] || modules[0];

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
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL SUBJECT HERO
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Top Pill Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 shadow-2xs">
              <span className="inline-block w-2 h-2 rounded-full bg-[#00D2B4]" />
              <span>
                ACADEMIC CURRICULUM • {grade.toUpperCase()} • {subjectKicker.toUpperCase()}
              </span>
            </div>

            {/* Massive Bold Headlines (3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
                Master
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>{subjectKicker}</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  theory.
                </span>
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9]">
                {grade.toUpperCase()} • FIRST PRINCIPLES.
              </h1>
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
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-white py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                {modules.length}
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
                100%
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Solved Derivations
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
        <section id="chapters-curriculum" className="py-12 sm:py-20 px-6 bg-[#f7f9fb]">
          <div className="mx-auto max-w-7xl space-y-8">
            {/* Dashboard Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
              <Link
                href={baseHref}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  activeView === "theory"
                    ? "bg-[#0F172A] text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                }`}
              >
                <span
                  className={`material-symbols-outlined text-base ${
                    activeView === "theory" ? "text-[#00D2B4]" : "text-slate-500"
                  }`}
                >
                  menu_book
                </span>
                <span>Theory Notes</span>
              </Link>

              {showExerciseNav ? (
                <Link
                  href={isPhysics ? `${baseHref}?exercise=all` : `${baseHref}?view=exercise`}
                  scroll={false}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeView === "exercise"
                      ? "bg-[#0F172A] text-white shadow-xs font-bold"
                      : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-base ${
                      activeView === "exercise" ? "text-[#00D2B4]" : "text-slate-500"
                    }`}
                  >
                    fitness_center
                  </span>
                  <span>Solved Exercises</span>
                </Link>
              ) : null}

              {showExamplesNav ? (
                <Link
                  href={`${baseHref}?view=examples`}
                  scroll={false}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                    activeView === "examples"
                      ? "bg-[#0F172A] text-white shadow-xs font-bold"
                      : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-base ${
                      activeView === "examples" ? "text-[#00D2B4]" : "text-slate-500"
                    }`}
                  >
                    lightbulb
                  </span>
                  <span>Worked Examples</span>
                </Link>
              ) : null}

              <Link
                href={`${baseHref}?view=lectures`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  activeView === "lectures"
                    ? "bg-[#0F172A] text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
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
              </Link>

              <Link
                href={`${baseHref}?view=syllabus`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showSyllabus
                    ? "bg-[#0F172A] text-white shadow-xs font-bold"
                    : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-200/60"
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
              </Link>

              <Link
                href={`${baseHref}?view=resources`}
                scroll={false}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all shrink-0 ${
                  showExtras
                    ? "bg-[#0F172A] text-white shadow-xs font-bold"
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
                <span>Exam Prep & Resources</span>
              </Link>
            </div>

            {/* TAB CONTENT: SYLLABUS, LECTURES, EXTRAS, OR CHAPTER VIEW */}
            {showExtras && extrasKind ? (
              <CourseExtrasView
                kind={extrasKind}
                title={copy.title}
                description={copy.description}
                items={extras?.items ?? []}
                courseLabel={subjectKicker}
              />
            ) : showSyllabus ? (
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
              />
            ) : showLecturesGallery && videos ? (
              <AcademyLecturesView
                modules={modules}
                videos={videos}
                courseTitle={copy.title}
                courseDescription={copy.description}
              />
            ) : (
              /* Two-Column Chapter & Lesson Explorer */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Chapter Selector */}
                <div className="lg:col-span-4 space-y-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                    Textbook Chapters ({modules.length})
                  </div>
                  {modules.map((m, idx) => {
                    const isActive = idx === activeModuleIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveModuleIdx(idx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          isActive
                            ? "bg-white border-slate-300 shadow-md shadow-slate-900/5 ring-1 ring-slate-900/5"
                            : "bg-white/50 border-slate-200/80 hover:bg-white hover:border-slate-300 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-xs font-bold uppercase tracking-wider ${
                              isActive ? "text-[#00A890]" : "text-slate-400"
                            }`}
                          >
                            {m.numberLabel}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {m.lessons.length} {m.lessons.length === 1 ? "unit" : "units"}
                          </span>
                        </div>
                        <h4
                          className={`text-base font-bold tracking-tight mt-1 ${
                            isActive ? "text-[#0F172A]" : "text-slate-700"
                          }`}
                        >
                          {m.title}
                        </h4>
                      </button>
                    );
                  })}
                </div>

                {/* Right Lessons List */}
                <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
                  {activeModule ? (
                    <div>
                      <div className="border-b border-slate-100 pb-5 mb-6">
                        <div className="inline-flex items-center gap-2 mb-1 px-3 py-0.5 rounded-full bg-[#E6FAF7] border border-[#B3F2E9] text-xs font-mono font-bold text-[#00A890]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00D2B4]" />
                          <span>{activeModule.numberLabel}</span>
                        </div>
                        <h3 className="text-2xl font-black text-[#0F172A] tracking-tight">
                          {activeModule.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {activeModule.lessons.length} units available in this chapter.
                        </p>
                      </div>

                      {activeModule.lessons.length === 0 ? (
                        <div className="py-12 text-center text-sm text-slate-500 font-mono">
                          {copy.emptyMessage || "No lessons available yet in this chapter."}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {activeModule.lessons.map((lesson, lIdx) => {
                            const done = isLessonDone(lesson.href);
                            return (
                              <Link
                                key={lIdx}
                                href={lesson.href}
                                className="group flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-300 hover:shadow-sm transition-all"
                              >
                                <div className="flex items-center gap-4 min-w-0 pr-4">
                                  <div
                                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                                      done
                                        ? "bg-[#E6FAF7] text-[#00A890]"
                                        : "bg-white border border-slate-200 text-slate-500 group-hover:border-slate-300"
                                    }`}
                                  >
                                    {done ? "✓" : String(lIdx + 1).padStart(2, "0")}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-[#0F172A] tracking-tight group-hover:text-[#00D2B4] transition-colors truncate">
                                      {lesson.title}
                                    </h4>
                                    {lesson.label ? (
                                      <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mt-0.5">
                                        {lesson.label}
                                      </div>
                                    ) : null}
                                  </div>
                                </div>

                                <span className="font-mono text-sm text-slate-400 group-hover:text-[#00D2B4] group-hover:translate-x-1 transition-all shrink-0">
                                  →
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-sm text-slate-500 font-mono">
                      {copy.emptyMessage}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* =========================================================================
            4. WORKSTATION CALLOUT CARD
           ========================================================================= */}
        <section className="border-t border-slate-200/60 bg-[#0F172A] text-white px-6 py-20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#00D2B4_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative mx-auto max-w-7xl flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono font-semibold text-[#00D2B4]">
                <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
                <span>{workstationCallout.badge}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                {workstationCallout.title}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
                {workstationCallout.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
              <Link
                href={workstationCallout.primaryActionHref}
                className="inline-flex items-center gap-3 rounded-xl bg-[#00D2B4] px-8 py-4 text-sm font-bold text-[#0F172A] transition-all hover:bg-[#00ebd0] hover:shadow-lg hover:shadow-[#00D2B4]/20 active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">science</span>
                <span>{workstationCallout.primaryActionLabel}</span>
                <span className="font-mono">→</span>
              </Link>
              <Link
                href="/academy/exam-prep"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-6 py-4 text-sm font-bold text-white transition-all hover:bg-slate-700 active:scale-95 border border-slate-700"
              >
                <span>Board MCQs & Past Papers</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
