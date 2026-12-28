"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type {
  PracticeCategory,
  PracticeQuestion,
  PracticeSection,
} from "@/lib/content/practice-types";
import { DIFFICULTY_LABELS } from "@/lib/content/practice-types";
import PracticeIDE from "./PracticeIDE";

const DIFFICULTY_CLASSES: Record<string, { badge: string; dot: string }> = {
  beginner: {
    badge: "bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-[#141414] dark:text-slate-300 dark:border-[#222222]",
    dot: "bg-slate-400 dark:bg-slate-500",
  },
  easy: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50",
    dot: "bg-emerald-500",
  },
  medium: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50",
    dot: "bg-amber-500",
  },
  hard: {
    badge: "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50",
    dot: "bg-rose-500",
  },
};

const CATEGORY_THEMES: Record<
  string,
  { label: string; tag: string; dot: string }
> = {
  "math-for-ai": {
    label: "Math for AI",
    tag: "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800/50",
    dot: "bg-indigo-500",
  },
  "machine-learning": {
    label: "Machine Learning",
    tag: "bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-[#00D2B4]/15 dark:text-[#00D2B4] dark:border-[#00D2B4]/30",
    dot: "bg-teal-500 dark:bg-[#00D2B4]",
  },
  "deep-learning": {
    label: "Deep Learning",
    tag: "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50",
    dot: "bg-rose-500",
  },
  python: {
    label: "Python Bedrock",
    tag: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50",
    dot: "bg-amber-500",
  },
};

type Props = {
  question: PracticeQuestion;
  allQuestions: PracticeQuestion[];
  categories: PracticeCategory[];
  sections: PracticeSection[];
};

export default function PracticeWorkstation({
  question,
  allQuestions,
  categories,
  sections,
}: Props) {
  const router = useRouter();

  // Split panel drag-resizing state
  const [leftWidthPercent, setLeftWidthPercent] = useState(45);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Tabs on left panel: Description vs Hints
  const [leftTab, setLeftTab] = useState<"description" | "hints">("description");

  // Quick Problem Switcher dropdown state
  const [isJumperOpen, setIsJumperOpen] = useState(false);
  const [jumperSearch, setJumperSearch] = useState("");
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  // Load solved IDs for checkmark indicators
  useEffect(() => {
    try {
      const raw = localStorage.getItem("aiml_practice_completed");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSolvedIds(parsed);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const currentIndex = allQuestions.findIndex((q) => q.id === question.id);
  const prevQuestion = currentIndex > 0 ? allQuestions[currentIndex - 1] : null;
  const nextQuestion =
    currentIndex < allQuestions.length - 1 ? allQuestions[currentIndex + 1] : null;

  const category = categories.find((c) => c.id === question.categoryId);
  const section = sections.find((s) => s.id === question.sectionId);
  const categoryTheme =
    CATEGORY_THEMES[question.categoryId] ?? {
      label: category?.name ?? question.categoryId,
      tag: "bg-slate-100 text-slate-700 border-slate-200",
      dot: "bg-slate-400",
    };
  const diffClass =
    DIFFICULTY_CLASSES[question.difficulty] ?? DIFFICULTY_CLASSES.beginner;

  const sampleTestCase = question.testCases[0];

  // Drag divider handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relativeX = moveEvent.clientX - rect.left;
      const newPercent = (relativeX / rect.width) * 100;
      // Clamp between 25% and 75%
      setLeftWidthPercent(Math.min(75, Math.max(25, newPercent)));
    };

    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  }, []);

  // Filtered jumper questions
  const jumperQuestions = allQuestions.filter((q) => {
    if (!jumperSearch.trim()) return true;
    const qLower = jumperSearch.toLowerCase();
    return (
      q.title.toLowerCase().includes(qLower) ||
      q.categoryId.toLowerCase().includes(qLower) ||
      q.sectionId.toLowerCase().includes(qLower)
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-[#f7f9fb] dark:bg-[#000000] text-slate-900 dark:text-slate-100 selection:bg-[#CCFBF1] selection:text-[#0F766E] overflow-hidden">
      {/* =========================================================================
          TOP WORKSTATION BAR: BREADCRUMBS, JUMPER & SEQUENTIAL NAV
         ========================================================================= */}
      <header className="shrink-0 border-b border-slate-200/80 dark:border-[#1F1F1F] bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md z-30">
        <div className="w-full max-w-[1900px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Breadcrumbs + Searchable Quick Problem Jumper */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/practice"
              className="font-bold text-xs font-mono text-slate-600 dark:text-slate-400 hover:text-[#00A890] dark:hover:text-[#00D2B4] transition flex items-center gap-1 shrink-0"
            >
              <span>← PRACTICE</span>
            </Link>
            <span className="text-slate-300 dark:text-slate-700">/</span>

            {/* Quick Jumper Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsJumperOpen(!isJumperOpen)}
                className="flex items-center gap-2 rounded-lg border border-slate-200/90 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#121212] px-2.5 py-1 text-xs font-bold text-[#0F172A] dark:text-white hover:bg-slate-100 dark:hover:bg-[#1A1A1A] hover:border-slate-300 dark:hover:border-[#2A2A2A] transition shadow-2xs cursor-pointer max-w-[240px] sm:max-w-md truncate"
                title="Click to jump to any drill"
              >
                <span className="font-mono text-slate-400 dark:text-slate-500">
                  #{String(currentIndex + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{question.title}</span>
                <span className="text-slate-400 dark:text-slate-500 text-[10px]">▾</span>
              </button>

              {/* Jumper Popover Menu */}
              {isJumperOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsJumperOpen(false)}
                  />
                  <div className="absolute left-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] shadow-xl z-50 p-3 space-y-2 animate-in fade-in zoom-in-95 duration-100">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1F1F1F] font-mono text-xs">
                      <span className="font-bold text-slate-800 dark:text-white">
                        Jump to Drill ({allQuestions.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsJumperOpen(false)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        ✕
                      </button>
                    </div>

                    <input
                      type="search"
                      placeholder="Filter drills by title or topic..."
                      value={jumperSearch}
                      onChange={(e) => setJumperSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212] px-3 py-1.5 text-xs text-slate-800 dark:text-white focus:bg-white dark:focus:bg-[#161616] focus:border-[#00D2B4] focus:outline-none"
                      autoFocus
                    />

                    <div className="max-h-72 overflow-y-auto space-y-1 divide-y divide-slate-50 dark:divide-[#1A1A1A] pr-1">
                      {jumperQuestions.map((q, idx) => {
                        const isSolved = solvedIds.includes(q.id);
                        const isCurrent = q.id === question.id;
                        const diff =
                          DIFFICULTY_CLASSES[q.difficulty] ??
                          DIFFICULTY_CLASSES.beginner;

                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setIsJumperOpen(false);
                              router.push(`/practice/${q.id}`);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition cursor-pointer ${
                              isCurrent
                                ? "bg-slate-900 dark:bg-[#1E293B] text-white font-bold"
                                : "hover:bg-slate-50 dark:hover:bg-[#161616] text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <span className="font-mono text-[10px] opacity-60">
                                #{String(idx + 1).padStart(2, "0")}
                              </span>
                              <span className="truncate">{q.title}</span>
                              {isSolved && (
                                <span className="text-emerald-400 text-[10px]">
                                  ✓
                                </span>
                              )}
                            </div>
                            <span
                              className={`shrink-0 rounded-full border px-1.5 py-0.2 text-[9px] font-semibold ${diff.badge}`}
                            >
                              {DIFFICULTY_LABELS[q.difficulty]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Category Pill */}
            <span className="hidden sm:inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#121212] px-2 py-0.5 text-[11px] font-mono text-slate-600 dark:text-slate-300 font-semibold uppercase">
              <span className={`w-1.5 h-1.5 rounded-full ${categoryTheme.dot}`} />
              <span>{category?.name ?? question.categoryId}</span>
            </span>
          </div>

          {/* Right: Sequential Navigation Buttons */}
          <div className="flex items-center gap-2 font-mono">
            {prevQuestion ? (
              <Link
                href={`/practice/${prevQuestion.id}`}
                className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1A1A1A] hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 font-bold shadow-2xs"
                title={`Previous: ${prevQuestion.title}`}
              >
                <span>‹ Prev</span>
              </Link>
            ) : (
              <span className="px-2.5 py-1 text-xs rounded-lg border border-slate-100 dark:border-[#1A1A1A] bg-slate-50 dark:bg-[#0D0D0D] text-slate-300 dark:text-slate-600 cursor-not-allowed">
                ‹ Prev
              </span>
            )}

            <span className="text-[11px] font-mono font-medium text-slate-400 dark:text-slate-500 px-1">
              {currentIndex + 1} / {allQuestions.length}
            </span>

            {nextQuestion ? (
              <Link
                href={`/practice/${nextQuestion.id}`}
                className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1A1A1A] hover:text-slate-900 dark:hover:text-white transition flex items-center gap-1 font-bold shadow-2xs"
                title={`Next: ${nextQuestion.title}`}
              >
                <span>Next ›</span>
              </Link>
            ) : (
              <span className="px-2.5 py-1 text-xs rounded-lg border border-slate-100 dark:border-[#1A1A1A] bg-slate-50 dark:bg-[#0D0D0D] text-slate-300 dark:text-slate-600 cursor-not-allowed">
                Next ›
              </span>
            )}
          </div>
        </div>
      </header>

      {/* =========================================================================
          WORKSTATION STAGE: RESIZABLE SPLIT PANELS
         ========================================================================= */}
      <div
        ref={containerRef}
        className="flex-1 min-h-0 w-full max-w-[1900px] mx-auto p-2 sm:p-3 overflow-hidden flex flex-col lg:flex-row relative"
      >
        {/* LEFT PANEL: UNIFIED DOCUMENT PANE (DESCRIPTION & HINTS) */}
        <div
          style={{ width: `${leftWidthPercent}%` }}
          className="h-full flex flex-col min-h-0 bg-white dark:bg-[#0A0A0A] rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] shadow-2xs overflow-hidden shrink-0"
        >
          {/* Top Panel Tab Bar (matching IDE Toolbar height & baseline) */}
          <div className="shrink-0 flex items-center justify-between border-b border-slate-200/80 dark:border-[#1F1F1F] bg-slate-50/70 dark:bg-[#0D0D0D] px-4 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLeftTab("description")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leftTab === "description"
                    ? "bg-white dark:bg-[#161616] text-[#0F172A] dark:text-white shadow-2xs border border-slate-200/80 dark:border-[#1F1F1F]"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                <span>📄 Description</span>
              </button>

              <button
                type="button"
                onClick={() => setLeftTab("hints")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  leftTab === "hints"
                    ? "bg-white dark:bg-[#161616] text-[#0F172A] dark:text-white shadow-2xs border border-slate-200/80 dark:border-[#1F1F1F]"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                <span>💡 Hints & Complexity</span>
              </button>
            </div>

            {/* Difficulty Pill */}
            <span
              className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${diffClass.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${diffClass.dot}`} />
              <span>{DIFFICULTY_LABELS[question.difficulty]}</span>
            </span>
          </div>

          {/* Left Panel Body (Independently Scrollable) */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {leftTab === "description" ? (
              <>
                {/* Title & Metadata */}
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-mono font-semibold uppercase ${categoryTheme.tag}`}
                    >
                      {category?.name ?? question.categoryId}
                    </span>
                    {section && (
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                        • {section.name}
                      </span>
                    )}
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0F172A] dark:text-white font-sans">
                    {question.title}
                  </h1>
                </div>

                {/* Mathematical Formulation & Problem Description */}
                <div className="border-t border-slate-100 dark:border-[#1F1F1F] pt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[[rehypeKatex, { strict: false }]]}
                    components={{
                      code({ node, className, children, ...props }: any) {
                        const isInline = !className?.includes("language-");
                        if (isInline) {
                          return (
                            <code
                              className="font-mono text-xs bg-slate-100 dark:bg-[#141414] text-slate-800 dark:text-slate-200 px-1.5 py-0.5 rounded border border-slate-200/60 dark:border-[#222222] font-semibold before:content-none after:content-none"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        }
                        return (
                          <code className={className} {...props}>
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {question.description}
                  </ReactMarkdown>
                </div>

                {/* Dynamic Sample Test Case Preview */}
                <div className="rounded-xl border border-slate-200/90 dark:border-[#1F1F1F] bg-slate-50/60 dark:bg-[#0D0D0D] p-4 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-[#1F1F1F]">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
                      <span className="font-bold text-[#0F172A] dark:text-white uppercase tracking-wider text-[11px]">
                        Sample Test Verification
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      {question.testCases.length} Test Case
                      {question.testCases.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  {sampleTestCase && sampleTestCase.input.trim() ? (
                    <div className="space-y-2">
                      <div>
                        <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                          Sample Input (stdin)
                        </div>
                        <pre className="rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] p-2.5 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">
                          {sampleTestCase.input}
                        </pre>
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                          Expected Output (stdout)
                        </div>
                        <pre className="rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-2.5 font-mono text-xs text-emerald-900 dark:text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                          {sampleTestCase.expectedOutput}
                        </pre>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] p-3 text-xs text-slate-600 dark:text-slate-400 font-sans leading-relaxed">
                      <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                        Statement & Architecture Verification
                      </span>
                      This drill validates class blueprints, object attributes,
                      and method state transitions without requiring console
                      printing.
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* HINTS & COMPLEXITY TAB */
              <div className="space-y-4">
                <div className="rounded-xl border border-teal-500/30 bg-teal-50/30 dark:bg-teal-950/20 p-4 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-teal-900 dark:text-[#00D2B4]">
                    <span>💡 Algorithmic First Principles</span>
                  </div>
                  <p className="leading-relaxed">
                    Break down the problem into elementary operations before
                    writing code. Avoid premature imports or heavy memory
                    allocations.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-4 space-y-2.5">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 font-mono">
                    Complexity Expectations
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div className="bg-slate-50 dark:bg-[#121212] p-2.5 rounded-lg border border-slate-200/70 dark:border-[#1F1F1F]">
                      <div className="text-slate-400 dark:text-slate-500 text-[10px]">TIME COMPLEXITY</div>
                      <div className="font-bold text-[#0F172A] dark:text-white mt-0.5">
                        O(N) Linear
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-[#121212] p-2.5 rounded-lg border border-slate-200/70 dark:border-[#1F1F1F]">
                      <div className="text-slate-400 dark:text-slate-500 text-[10px]">AUX SPACE</div>
                      <div className="font-bold text-[#0F172A] dark:text-white mt-0.5">
                        O(1) Constant
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-4 text-xs text-slate-600 dark:text-slate-400 space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] font-mono">
                    WASM Environment Notes
                  </div>
                  <p className="leading-relaxed">
                    Code executes in your browser using Pyodide v0.26.4 with
                    NumPy and SciPy preloaded. Use standard input/output mapping
                    where required.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* DRAGGABLE RESIZABLE SPLIT DIVIDER */}
        <div
          onMouseDown={handleMouseDown}
          className={`hidden lg:flex w-2.5 shrink-0 items-center justify-center cursor-col-resize select-none group transition-colors ${
            isDragging ? "bg-[#00D2B4]" : "hover:bg-[#00D2B4]/40"
          }`}
          title="Drag to resize panels"
        >
          <div className="w-1 h-8 rounded-full bg-slate-300 dark:bg-[#2A2A2A] group-hover:bg-[#00D2B4] transition-colors" />
        </div>

        {/* RIGHT PANEL: FULL-HEIGHT ELEVATED MONACO IDE */}
        <div
          style={{ width: `${100 - leftWidthPercent}%` }}
          className="h-full flex flex-col min-h-0 shrink-0"
        >
          <PracticeIDE question={question} />
        </div>
      </div>
    </div>
  );
}
