"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DIFFICULTY_LABELS,
  type PracticeCategory,
  type PracticeQuestion,
  type PracticeSection,
} from "@/lib/content/practice-types";

const DIFFICULTY_CLASSES: Record<string, { badge: string; dot: string; order: number }> = {
  beginner: {
    badge: "bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-[#141414] dark:text-slate-300 dark:border-[#222222]",
    dot: "bg-slate-400 dark:bg-slate-500",
    order: 1,
  },
  easy: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50",
    dot: "bg-emerald-500",
    order: 2,
  },
  medium: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50",
    dot: "bg-amber-500",
    order: 3,
  },
  hard: {
    badge: "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50",
    dot: "bg-rose-500",
    order: 4,
  },
};

const CATEGORY_THEMES: Record<
  string,
  { label: string; tag: string; dot: string; icon: string }
> = {
  "math-for-ai": {
    label: "Math for AI",
    tag: "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800/50",
    dot: "bg-indigo-500",
    icon: "calculate",
  },
  "machine-learning": {
    label: "Machine Learning",
    tag: "bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-[#00D2B4]/15 dark:text-[#00D2B4] dark:border-[#00D2B4]/30",
    dot: "bg-teal-500 dark:bg-[#00D2B4]",
    icon: "psychology",
  },
  "deep-learning": {
    label: "Deep Learning",
    tag: "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800/50",
    dot: "bg-rose-500",
    icon: "hub",
  },
  python: {
    label: "Python Bedrock",
    tag: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50",
    dot: "bg-amber-500",
    icon: "terminal",
  },
};

type Props = {
  categories: PracticeCategory[];
  sections: PracticeSection[];
  questions: PracticeQuestion[];
};

export default function PracticeList({
  categories,
  sections,
  questions,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedSection, setSelectedSection] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unsolved" | "solved">("all");
  const [viewMode, setViewMode] = useState<"grouped" | "table">("grouped");
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState<"default" | "difficulty" | "title" | "status">("default");
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  // Sync solved status from localStorage
  useEffect(() => {
    setIsMounted(true);
    const syncSolved = () => {
      try {
        const stored = localStorage.getItem("aiml_practice_completed");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setSolvedIds(parsed);
          }
        }
      } catch (err) {
        console.error("Failed to load solved practice questions:", err);
      }
    };

    syncSolved();
    window.addEventListener("aiml_practice_completed_updated", syncSolved);
    return () => {
      window.removeEventListener("aiml_practice_completed_updated", syncSolved);
    };
  }, []);

  // Filter sections based on selected category
  const filteredSections = useMemo(() => {
    if (activeCategory === "all") return sections;
    return sections.filter((s) => s.categoryId === activeCategory);
  }, [sections, activeCategory]);

  // Compute counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: questions.length };
    categories.forEach((c) => {
      counts[c.id] = questions.filter((q) => q.categoryId === c.id).length;
    });
    return counts;
  }, [categories, questions]);

  // Compute counts per difficulty
  const difficultyCounts = useMemo(() => {
    const counts: Record<string, number> = { all: questions.length };
    (["beginner", "easy", "medium", "hard"] as const).forEach((d) => {
      counts[d] = questions.filter((q) => q.difficulty === d).length;
    });
    return counts;
  }, [questions]);

  // Filtered question set
  const filteredQuestions = useMemo(() => {
    let list = questions.filter((q) => {
      if (activeCategory !== "all" && q.categoryId !== activeCategory) {
        return false;
      }
      if (selectedSection !== "all" && q.sectionId !== selectedSection) {
        return false;
      }
      if (
        selectedDifficulty !== "all" &&
        q.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      const isSolved = solvedIds.includes(q.id);
      if (statusFilter === "solved" && !isSolved) return false;
      if (statusFilter === "unsolved" && isSolved) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesTitle = q.title.toLowerCase().includes(query);
        const matchesDesc = q.description.toLowerCase().includes(query);
        const matchesSection = q.sectionId.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesSection) return false;
      }

      return true;
    });

    if (sortBy === "difficulty") {
      list = [...list].sort(
        (a, b) =>
          (DIFFICULTY_CLASSES[a.difficulty]?.order ?? 0) -
          (DIFFICULTY_CLASSES[b.difficulty]?.order ?? 0)
      );
    } else if (sortBy === "title") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "status") {
      list = [...list].sort((a, b) => {
        const aSolved = solvedIds.includes(a.id) ? 1 : 0;
        const bSolved = solvedIds.includes(b.id) ? 1 : 0;
        return aSolved - bSolved;
      });
    }

    return list;
  }, [
    questions,
    activeCategory,
    selectedSection,
    selectedDifficulty,
    statusFilter,
    searchQuery,
    sortBy,
    solvedIds,
  ]);

  // Group filtered questions by category for the NeetCode grouped view
  const questionsByCategory = useMemo(() => {
    const map = new Map<string, PracticeQuestion[]>();
    categories.forEach((c) => {
      map.set(c.id, []);
    });

    filteredQuestions.forEach((q) => {
      const existing = map.get(q.categoryId);
      if (existing) {
        existing.push(q);
      } else {
        map.set(q.categoryId, [q]);
      }
    });

    return map;
  }, [categories, filteredQuestions]);

  const solvedPercentage =
    questions.length > 0
      ? Math.round((solvedIds.length / questions.length) * 100)
      : 0;

  const handleResetFilters = () => {
    setSearchQuery("");
    setActiveCategory("all");
    setSelectedSection("all");
    setSelectedDifficulty("all");
    setStatusFilter("all");
    setSortBy("default");
  };

  const toggleCategoryCollapse = (catId: string) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  // Helper to render an individual LeetCode-style problem row
  const renderProblemRow = (q: PracticeQuestion, index: number) => {
    const isSolved = isMounted && solvedIds.includes(q.id);
    const category = categories.find((c) => c.id === q.categoryId);
    const section = sections.find((s) => s.id === q.sectionId);
    const diffClass =
      DIFFICULTY_CLASSES[q.difficulty] ?? DIFFICULTY_CLASSES.beginner;
    const catTheme = CATEGORY_THEMES[q.categoryId] ?? {
      label: category?.name ?? q.categoryId,
      tag: "bg-slate-100 text-slate-700 border-slate-200",
      dot: "bg-slate-400",
      icon: "code",
    };

    return (
      <Link
        key={q.id}
        href={`/practice/${q.id}`}
        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-[#1F1F1F] hover:bg-slate-50/80 dark:hover:bg-[#121212]/80 transition-colors cursor-pointer"
      >
        {/* Left: Status Checkbox + Index + Title */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Status Icon */}
          <div className="shrink-0 flex items-center justify-center">
            {isSolved ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xs">
                <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            ) : (
              <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-300 dark:border-[#2D2D2D] group-hover:border-[#00D2B4] transition-colors" />
            )}
          </div>

          {/* Number */}
          <span className="shrink-0 font-mono text-xs text-slate-400 dark:text-slate-500 w-6">
            {String(index + 1).padStart(2, "0")}
          </span>

          {/* Title */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-[#0F172A] dark:text-slate-100 group-hover:text-[#00A890] dark:group-hover:text-[#00D2B4] transition font-sans truncate">
                {q.title}
              </span>
            </div>
          </div>
        </div>

        {/* Right Metadata: Domain/Section Tag + Difficulty Badge + Test Cases + Action */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-4 shrink-0 sm:justify-end pl-8 sm:pl-0">
          {/* Domain / Subtopic Tag */}
          <span className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] px-2 py-0.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <span className={`w-1.5 h-1.5 rounded-full ${catTheme.dot}`} />
            <span>{category?.name ?? q.categoryId}</span>
            {section && <span className="text-slate-400 dark:text-slate-500">/ {section.name}</span>}
          </span>

          {/* Difficulty Badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${diffClass.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${diffClass.dot}`} />
            <span>{DIFFICULTY_LABELS[q.difficulty]}</span>
          </span>

          {/* Test cases count */}
          <span className="hidden md:inline-flex items-center text-[11px] font-mono text-slate-400 dark:text-slate-500">
            {q.testCases.length} Tests
          </span>

          {/* Action Button */}
          <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-[#00A890] dark:text-[#00D2B4] group-hover:bg-[#00D2B4]/10 dark:group-hover:bg-[#00D2B4]/20 transition">
            <span>Solve</span>
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
          </span>
        </div>
      </Link>
    );
  };

  return (
    <div className="w-full">
      {/* =========================================================================
          1. MONUMENTAL HERO SECTION (EDITORIAL BRAND ALIGNED)
         ========================================================================= */}
      <section className="relative border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] px-6 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl">
          {/* Massive Bold Headlines (3 Lines Matching Core Brand) */}
          <div className="space-y-1 sm:space-y-2 max-w-6xl">
            <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9]">
              Implement
            </h1>
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
              <span>Algorithmic</span>
              <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                intelligence.
              </span>
            </h1>
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 dark:text-slate-600 uppercase leading-[0.9]">
              In Your Browser.
            </h1>
          </div>

          {/* Asymmetric Subtitle & Action Grid */}
          <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-8 sm:pt-10">
            <div className="lg:col-span-7">
              <p className="text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-300 leading-snug max-w-2xl font-sans">
                Master AI mathematics and computational systems through high-density code drills.
                Implement vector geometry, autograd DAGs, loss functions, and PyObject protocols
                directly with instant Pyodide WebAssembly test evaluation.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
              <a
                href="#problem-directory"
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] dark:bg-[#121212] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#1A1A1A] dark:hover:border-[#00D2B4]/40 px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
              >
                <span>Browse Problem Directory</span>
                <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                  ↓
                </span>
              </a>
              <Link
                href="/ai-lab"
                className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#0D0D0D] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white transition-all hover:bg-slate-50 dark:hover:bg-[#161616] shadow-sm active:scale-95 border border-slate-200/80 dark:border-[#1F1F1F] cursor-pointer"
              >
                <span>33+ Interactive Labs</span>
                <span className="text-[#00D2B4] font-mono text-xs">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. STANDALONE HIGH-TRUST METRICS BAR
         ========================================================================= */}
      <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] py-8 px-6 font-mono shadow-2xs">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                <span>Total Drills</span>
              </div>
              <div className="text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                {questions.length}+
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                From basic dot products to reverse autograd
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="h-2 w-2 rounded-full bg-[#00D2B4]" />
                <span>Challenges Solved</span>
              </div>
              <div className="text-3xl font-bold tracking-tight text-[#00A890] dark:text-[#00D2B4] flex items-baseline gap-2">
                <span>{isMounted ? solvedIds.length : 0}</span>
                <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                  ({isMounted ? solvedPercentage : 0}%)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                Saved in local browser memory
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span>Core AI Domains</span>
              </div>
              <div className="text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                {categories.length}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                Math • ML • Deep Learning • Python
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Execution Engine</span>
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white flex items-center gap-2">
                <span>Pyodide WASM</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-sans">
                Zero server latency, NumPy included
              </p>
            </div>
          </div>

          {/* Animated Progress Bar */}
          {isMounted && (
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#1F1F1F]">
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5 font-mono">
                <span>Overall Completion: {solvedIds.length} of {questions.length} Solved</span>
                <span className="font-bold text-[#0F172A] dark:text-[#00D2B4]">{solvedPercentage}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-[#1F1F1F] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-teal-400 to-[#00D2B4] transition-all duration-700 rounded-full"
                  style={{ width: `${solvedPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* =========================================================================
          3. PROBLEM DIRECTORY: NEETCODE/LEETCODE HIGH-DENSITY EXPERIENCE
         ========================================================================= */}
      <section id="problem-directory" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Domain Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-[#1F1F1F] pb-4">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setSelectedSection("all");
            }}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#0F172A] dark:bg-[#1E293B] dark:border dark:border-[#00D2B4]/40 text-white shadow-xs font-bold"
                : "bg-white dark:bg-[#0D0D0D] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#1F1F1F] hover:bg-slate-50 dark:hover:bg-[#161616] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <span>All Domains</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono font-semibold ${
                activeCategory === "all"
                  ? "bg-white/20 dark:bg-white/10 text-[#00D2B4]"
                  : "bg-slate-100 dark:bg-[#1A1A1A] text-slate-600 dark:text-slate-400"
              }`}
            >
              {categoryCounts.all}
            </span>
          </button>

          {categories.map((c) => {
            const isActive = activeCategory === c.id;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveCategory(c.id);
                  setSelectedSection("all");
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? "bg-[#0F172A] dark:bg-[#1E293B] dark:border dark:border-[#00D2B4]/40 text-white shadow-xs font-bold"
                    : "bg-white dark:bg-[#0D0D0D] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-[#1F1F1F] hover:bg-slate-50 dark:hover:bg-[#161616] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{c.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono font-semibold ${
                    isActive
                      ? "bg-white/20 dark:bg-white/10 text-[#00D2B4]"
                      : "bg-slate-100 dark:bg-[#1A1A1A] text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {categoryCounts[c.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter & Control Bar */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="search"
                placeholder="Search drills by concept, formula, function, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50/60 dark:bg-[#0D0D0D] pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-[#00D2B4] focus:bg-white dark:focus:bg-[#121212] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 transition"
                aria-label="Search problems"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Subtopic Filter Dropdown */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="practice-section-select"
                className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
              >
                Subtopic:
              </label>
              <select
                id="practice-section-select"
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50/60 dark:bg-[#0D0D0D] px-3 py-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 focus:border-[#00D2B4] focus:bg-white dark:focus:bg-[#121212] focus:outline-none focus:ring-2 focus:ring-[#00D2B4]/20 cursor-pointer"
              >
                <option value="all">All Subtopics</option>
                {filteredSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter Toggle */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50/80 dark:bg-[#0D0D0D] p-1">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  statusFilter === "all"
                    ? "bg-white dark:bg-[#1A1A1A] text-slate-900 dark:text-white shadow-2xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("unsolved")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  statusFilter === "unsolved"
                    ? "bg-white dark:bg-[#1A1A1A] text-slate-900 dark:text-white shadow-2xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Unsolved
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("solved")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  statusFilter === "solved"
                    ? "bg-teal-50 dark:bg-[#00D2B4]/20 text-teal-800 dark:text-[#00D2B4] shadow-2xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Solved ({isMounted ? solvedIds.length : 0})
              </button>
            </div>
          </div>

          {/* Difficulty Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-[#1F1F1F]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
                Tier:
              </span>
              <button
                type="button"
                onClick={() => setSelectedDifficulty("all")}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                  selectedDifficulty === "all"
                    ? "border-[#0F172A] dark:border-[#00D2B4]/60 bg-[#0F172A] dark:bg-[#121212] text-white dark:text-[#00D2B4] font-bold"
                    : "border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#161616] dark:hover:text-white"
                }`}
              >
                All Tiers ({difficultyCounts.all})
              </button>

              {(["beginner", "easy", "medium", "hard"] as const).map((d) => {
                const count = difficultyCounts[d] ?? 0;
                const isSelected = selectedDifficulty === d;
                const diffStyle = DIFFICULTY_CLASSES[d];

                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDifficulty(isSelected ? "all" : d)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      isSelected
                        ? `${diffStyle.badge} ring-2 ring-offset-1 ring-slate-400 dark:ring-[#00D2B4]/50 dark:ring-offset-black font-bold`
                        : "border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#161616] dark:hover:text-white"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${diffStyle.dot}`} />
                    <span>{DIFFICULTY_LABELS[d]}</span>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* View Mode Toggle: Grouped Curriculum vs Problem Table */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0D0D0D] dark:border dark:border-[#1F1F1F] rounded-xl p-1 font-mono text-xs">
              <button
                type="button"
                onClick={() => setViewMode("grouped")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition font-medium cursor-pointer ${
                  viewMode === "grouped"
                    ? "bg-[#0F172A] dark:bg-[#1A1A1A] text-white dark:text-[#00D2B4] shadow-2xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                title="NeetCode style grouped curriculum view"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <span>Grouped Modules</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition font-medium cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#0F172A] dark:bg-[#1A1A1A] text-white dark:text-[#00D2B4] shadow-2xs font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
                title="LeetCode style problem table view"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                <span>Problem Table</span>
              </button>
            </div>
          </div>
        </div>

        {/* Results Counter, Sorter & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono font-medium text-slate-500 dark:text-slate-400 px-1">
          <div>
            Showing{" "}
            <span className="font-bold text-[#0F172A] dark:text-white">
              {filteredQuestions.length}
            </span>{" "}
            of {questions.length} drills
          </div>

          <div className="flex items-center gap-3">
            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5">
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] px-2 py-1 text-xs text-slate-700 dark:text-slate-200 cursor-pointer focus:outline-none"
              >
                <option value="default">Default Order</option>
                <option value="difficulty">Difficulty (Easy → Hard)</option>
                <option value="title">Title (A → Z)</option>
                <option value="status">Solved First</option>
              </select>
            </div>

            {(searchQuery ||
              activeCategory !== "all" ||
              selectedSection !== "all" ||
              selectedDifficulty !== "all" ||
              statusFilter !== "all" ||
              sortBy !== "default") && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[#00A890] dark:text-[#00D2B4] hover:text-teal-800 dark:hover:text-[#00baa0] underline text-xs font-semibold cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        </div>

        {/* =========================================================================
            4. PROBLEM LIST RENDERING (GROUPED VS FLAT TABLE)
           ========================================================================= */}
        {filteredQuestions.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] p-12 text-center shadow-2xs">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-[#121212] flex items-center justify-center text-slate-400 dark:text-slate-500 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
              No matching drills found
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Try adjusting your search terms, difficulty tiers, or category subtopics.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] dark:bg-[#161616] dark:border dark:border-[#1F1F1F] dark:hover:bg-[#202020] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : viewMode === "grouped" ? (
          /* =========================================================================
             MODE 1: NEETCODE-STYLE GROUPED DOMAIN ACCORDIONS
             ========================================================================= */
          <div className="space-y-6">
            {categories.map((c) => {
              const catQuestions = questionsByCategory.get(c.id) || [];
              if (activeCategory !== "all" && activeCategory !== c.id) return null;
              if (catQuestions.length === 0) return null;

              const isCollapsed = collapsedCategories[c.id] ?? false;
              const catSolved = catQuestions.filter((q) =>
                solvedIds.includes(q.id)
              ).length;
              const catProgress =
                catQuestions.length > 0
                  ? Math.round((catSolved / catQuestions.length) * 100)
                  : 0;
              const catTheme = CATEGORY_THEMES[c.id] ?? {
                label: c.name,
                tag: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#141414] dark:text-slate-300 dark:border-[#222222]",
                dot: "bg-slate-400 dark:bg-slate-500",
                icon: "code",
              };

              return (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] shadow-2xs overflow-hidden"
                >
                  {/* Domain Accordion Header */}
                  <div
                    onClick={() => toggleCategoryCollapse(c.id)}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 bg-gradient-to-r from-slate-50/80 via-white to-slate-50/40 dark:from-[#0D0D0D] dark:via-[#0D0D0D] dark:to-[#0D0D0D] border-b border-slate-200/80 dark:border-[#1F1F1F] cursor-pointer hover:bg-slate-50 dark:hover:bg-[#121212] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full ${catTheme.dot}`} />
                      <h3 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-white font-sans">
                        {c.name}
                      </h3>
                      <span className="rounded-md border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#141414] px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-400">
                        {catQuestions.length} Drills
                      </span>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 font-mono">
                      {/* Solved fraction & mini bar */}
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-[#0F172A] dark:text-[#00D2B4]">{catSolved}</span>
                        <span>/</span>
                        <span>{catQuestions.length} Solved</span>
                        <div className="hidden sm:block w-20 h-1.5 bg-slate-200 dark:bg-[#1F1F1F] rounded-full overflow-hidden ml-1">
                          <div
                            className="h-full bg-[#00D2B4] rounded-full transition-all"
                            style={{ width: `${catProgress}%` }}
                          />
                        </div>
                      </div>

                      {/* Collapse Chevron */}
                      <button
                        type="button"
                        aria-label="Toggle Domain"
                        className="p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-[#1F1F1F] text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition"
                      >
                        <svg
                          className={`w-4 h-4 transition-transform ${
                            isCollapsed ? "-rotate-90" : "rotate-0"
                          }`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Problem Rows */}
                  {!isCollapsed && (
                    <div className="divide-y divide-slate-100 dark:divide-[#1F1F1F]">
                      {catQuestions.map((q, idx) => renderProblemRow(q, idx))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* =========================================================================
             MODE 2: LEETCODE-STYLE UNIFIED PROBLEM TABLE
             ========================================================================= */
          <div className="rounded-2xl border border-slate-200/90 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A] shadow-2xs overflow-hidden">
            {/* Table Header Bar */}
            <div className="hidden sm:flex items-center justify-between px-6 py-3 bg-slate-50/90 dark:bg-[#0D0D0D] border-b border-slate-200/80 dark:border-[#1F1F1F] font-mono text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <span className="w-5 text-center">Status</span>
                <span className="w-6">#</span>
                <span>Challenge Title</span>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="w-36 text-left">Domain</span>
                <span className="w-24 text-left">Difficulty</span>
                <span className="w-20 text-left hidden md:inline">Tests</span>
                <span className="w-16 text-right">Action</span>
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-slate-100 dark:divide-[#1F1F1F]">
              {filteredQuestions.map((q, idx) => renderProblemRow(q, idx))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
