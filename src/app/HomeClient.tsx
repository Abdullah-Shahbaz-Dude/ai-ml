"use client";

import { useState } from "react";
import Link from "next/link";

export default function HomeClient({ mockPaperLink = null }: { mockPaperLink?: { href: string; label: string } | null }) {
  // --- Doola-Style Path Finder State (2 Questions) ---
  const [goal, setGoal] = useState<"ai" | "stem" | "lab" | "practice">("ai");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">(
    "beginner",
  );

  // Recommendation mapping based on goal + level
  const recommendations: Record<
    string,
    {
      title: string;
      href: string;
      duration: string;
      units: number;
      desc: string;
    }
  > = {
    "ai-beginner": {
      title: "Python Architecture & Computational Bedrock",
      href: "/ai-ml/python",
      duration: "18h",
      units: 12,
      desc: "Master Python from the inside out: heap memory allocations, PyObject pointers, and dunder protocols.",
    },
    "ai-intermediate": {
      title: "Linear Algebra & Geometric Spaces for AI",
      href: "/ai-ml/math-for-ai",
      duration: "22h",
      units: 10,
      desc: "Develop geometric intuition for vector dot products, projections, eigenvalues, and multivariate Jacobians.",
    },
    "ai-advanced": {
      title: "Deep Learning Graphs & Transformer Attention",
      href: "/ai-ml/deep-learning",
      duration: "32h",
      units: 16,
      desc: "Implement reverse-mode automatic differentiation from scratch, then construct multi-head self-attention.",
    },
    "stem-beginner": {
      title: "Secondary STEM Foundations (9th & 10th Grade)",
      href: "/academy/9th",
      duration: "Full Year",
      units: 24,
      desc: "Physics, Mathematics and Computer Science with intuitive explanations and conceptual chapter breakdowns.",
    },
    "stem-intermediate": {
      title: "Higher Secondary FSc Calculus & Vector Physics",
      href: "/academy/11th",
      duration: "Full Year",
      units: 30,
      desc: "Derivatives as tangent slopes, kinematics, integration, and electromagnetism taught from first principles.",
    },
    "stem-advanced": {
      title: "FBISE & Punjab Boards Exam Prep Vault",
      href: "/academy/exam-prep",
      duration: "550+ MCQs",
      units: 18,
      desc: "Board format practice, chapter questions and independent mock papers with worked marking keys.",
    },
    "lab-beginner": {
      title: "Interactive AI Lab: Matrix & Vector Visualizer",
      href: "/ai-lab",
      duration: "Self-Paced",
      units: 33,
      desc: "Directly manipulate 2D and 3D eigenvector transformations and see matrices come alive in real time.",
    },
    "lab-intermediate": {
      title: "Interactive AI Lab: Attention & LoRA Workstations",
      href: "/ai-lab",
      duration: "Self-Paced",
      units: 33,
      desc: "Explore scaled dot-product attention heatmaps and low-rank adapter decomposition interactively.",
    },
    "lab-advanced": {
      title: "Interactive AI Lab: Quantization & Optimizer Arena",
      href: "/ai-lab",
      duration: "Self-Paced",
      units: 33,
      desc: "Analyze FP32 vs INT8 precision drops and compare AdamW vs SGD on non-convex loss surfaces.",
    },
    "practice-beginner": {
      title: "Practice Arena: Vector Norm & Dot Product Drills",
      href: "/practice",
      duration: "30+ Drills",
      units: 10,
      desc: "Implement fundamental geometric operations with instant automated test suite evaluation.",
    },
    "practice-intermediate": {
      title: "Practice Arena: Mean Squared Error & Cross-Entropy",
      href: "/practice",
      duration: "30+ Drills",
      units: 15,
      desc: "Derive and code loss functions and forward passes directly in the client WebAssembly editor.",
    },
    "practice-advanced": {
      title: "Practice Arena: Attention Heads & Matrix Derivatives",
      href: "/practice",
      duration: "30+ Drills",
      units: 20,
      desc: "Solve advanced interview-level ML engineering and backpropagation coding challenges.",
    },
  };

  const activeRec =
    recommendations[`${goal}-${level}`] || recommendations["ai-beginner"];

  // --- Doola-Style Tabbed Suite State ---
  const [suiteTab, setSuiteTab] = useState<
    "python" | "math" | "dl" | "stem" | "board"
  >("python");

  // --- FAQ Accordion State ---
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. BOLD, MONUMENTAL HERO (PYTHON READER #f7f9fb CANVAS & AUGMENTED CYAN)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Massive Bold Headlines (Single semantic H1 for search engines, styled across lines) */}
            <h1 className="space-y-1 sm:space-y-2 max-w-6xl">
              <span className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] break-words block">
                Decode{" "}
              </span>
              <span className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] break-words flex flex-wrap items-baseline gap-4">
                <span>Artificial</span>{" "}
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  minds.
                </span>{" "}
              </span>
              <span className="text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9] break-words block">
                And Core Science.
              </span>
            </h1>

            {/* Asymmetric Subtitle & Action Grid (Minimal, High Contrast, Borderless) */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 leading-snug max-w-2xl">
                  Theory of Intelligence brings first-principles AI and STEM
                  education together—helping you decode artificial minds and
                  core science through machine learning and interactive labs,
                  plus Class 9–12 Mathematics, Physics and Computer Science
                  notes, solved exercises and board exam preparation.
                </p>
              </div>

              {/* Action Buttons: Obsidian Pill + Cyan Glow */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <Link
                  href="/ai-ml/python"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0"
                >
                  <span>Start Learning Free</span>
                  <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
                <Link
                  href="/ai-lab"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-all hover:bg-slate-50 shadow-sm active:scale-95 border-0"
                >
                  <span>Launch 33+ Labs</span>
                  <span className="text-[#00D2B4] font-mono text-xs">●</span>
                </Link>
                {mockPaperLink && (
                  <Link href={mockPaperLink.href} prefetch={false}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:border-[#00D2B4] hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#121212] dark:text-white dark:hover:border-[#00D2B4] dark:hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-[#00D2B4]">
                    2027 Punjab Board Mock Papers · PDF + timed <span aria-hidden="true" className="text-[#00D2B4] font-mono">→</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR (CRISP WHITE WITH STEMTECH 4-DISCIPLINE ACCENTS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-white py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                350+
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Interactive Lessons
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                33+
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Visual Workstations
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                550+
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Board Exam MCQs
              </div>
            </div>
            <div className="border-l-[3px] border-[#52C69D] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
                0.0s
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Setup Friction
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. INTERACTIVE LEARNING PATH MATCHER (PYTHON READER #f7f9fb + WHITE CARD)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-[#f7f9fb] py-16 sm:py-24 px-6">
          <div className="mx-auto max-w-5xl">
            <div className="text-center space-y-3 mb-10">
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A]">
                Find Your Path in 2 Questions
              </h2>
              <p className="text-base text-slate-600 font-sans max-w-xl mx-auto">
                Tell us your primary goal and background level, and we will
                match you directly to the ideal track.
              </p>
            </div>

            {/* Matcher Box - Pure White Surface against #f7f9fb Canvas */}
            <div className="rounded-3xl bg-white p-6 sm:p-10 shadow-[0_12px_45px_-10px_rgba(15,23,42,0.08)] border-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-8 border-b border-slate-100">
                {/* Question 1 */}
                <div className="space-y-3">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-slate-800 block">
                    1. What is your primary learning goal?
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { key: "ai", label: "Artificial Intelligence & LLMs" },
                      {
                        key: "stem",
                        label: "High School & Board Prep (9th–12th)",
                      },
                      { key: "lab", label: "Interactive Visual Simulations" },
                      {
                        key: "practice",
                        label: "Algorithmic & Coding Practice",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setGoal(opt.key as any)}
                        className={`p-3.5 rounded-xl text-xs font-medium text-left transition-all cursor-pointer flex items-center justify-between border-0 ${
                          goal === opt.key
                            ? "bg-[#0F172A] text-white shadow-sm font-bold"
                            : "bg-[#f7f9fb] text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {goal === opt.key && (
                          <span className="text-[#00D2B4] font-bold">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question 2 */}
                <div className="space-y-3">
                  <label className="font-mono text-xs font-bold uppercase tracking-wider text-slate-800 block">
                    2. What is your current background level?
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      {
                        key: "beginner",
                        label: "Beginner (New to Code & Physics)",
                      },
                      {
                        key: "intermediate",
                        label: "Intermediate (Undergrad / Familiar)",
                      },
                      {
                        key: "advanced",
                        label: "Advanced (Developer / Exam Topper)",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setLevel(opt.key as any)}
                        className={`p-3.5 rounded-xl text-xs font-medium text-left transition-all cursor-pointer flex items-center justify-between border-0 ${
                          level === opt.key
                            ? "bg-[#0F172A] text-white shadow-sm font-bold"
                            : "bg-[#f7f9fb] text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {level === opt.key && (
                          <span className="text-[#00D2B4] font-bold">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Matched Recommendation Card - Borderless Tonal Elevation */}
              <div className="mt-8 pt-2 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#f7f9fb] rounded-2xl p-6 shadow-xs border-0">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="font-bold text-[#0F766E] uppercase">
                      Recommended for you:
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-600">{activeRec.duration}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                    {activeRec.title}
                  </h3>
                  <p className="text-sm text-slate-600 font-sans leading-relaxed max-w-xl">
                    {activeRec.desc}
                  </p>
                </div>

                <Link
                  href={activeRec.href}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00D2B4] hover:bg-[#00baa0] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] shadow-md transition-colors whitespace-nowrap self-start md:self-auto group border-0"
                >
                  <span>Start Track Now</span>
                  <span className="text-[#0F172A] group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. HOW IT WORKS: THE 4-STEP FIRST-PRINCIPLES JOURNEY (BORDERLESS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-white py-16 sm:py-24 px-6">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl mb-12 space-y-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                How It Works
              </h2>
              <p className="text-base text-slate-600 font-sans">
                A structured four-step journey from elementary bedrock to
                production intelligence.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Step 1 - Borderless Elevated on #f7f9fb */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">01</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#CCFBF1] text-[#0F766E] font-bold text-[10px]">
                    Step 1
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Build the Bedrock
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Inspect CPython memory allocations, pointer arrays, and
                  multidimensional vector geometry. Zero hand-waving or black
                  boxes.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#0F766E] font-semibold">
                  Track 01 &amp; Track 02
                </div>
              </div>

              {/* Step 2 - Borderless Elevated on #f7f9fb */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">02</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#F3E8FF] text-[#6B21A8] font-bold text-[10px]">
                    Step 2
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Derive Neural Graphs
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Construct reverse-mode automatic differentiation from scratch,
                  implement self-attention matrices, and train neural compute
                  graphs.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#6B21A8] font-semibold">
                  Track 05 &amp; Track 06
                </div>
              </div>

              {/* Step 3 - Borderless Elevated on #f7f9fb */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">03</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] font-bold text-[10px]">
                    Step 3
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Verify Visually in Lab
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Interact with 33+ graphical workstations: rotate 3D
                  eigenvectors, test quantization degradation, and tune LoRA
                  rank adapters.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#B45309] font-semibold">
                  33+ Workstations
                </div>
              </div>

              {/* Step 4 - Borderless Elevated on #f7f9fb */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">04</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#DCF8EA] text-[#047857] font-bold text-[10px]">
                    Step 4
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Scale &amp; Excel in Exams
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Deploy Linux daemons, manage GPU inference budgets, or master
                  Pakistani board exam pairing schemes with 550+ MCQs.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#047857] font-semibold">
                  Track 08 &amp; Board Vault
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            5. TABBED LEARNING SUITE (PYTHON READER #f7f9fb CANVAS + WHITE CARDS)
           ========================================================================= */}
        <section
          id="suite-tracks"
          className="border-b border-slate-200/60 bg-[#f7f9fb] py-16 sm:py-24 px-6"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] mt-2">
                  Complete Curriculum Tracks
                </h2>
              </div>
              <p className="font-mono text-xs text-slate-500 max-w-sm sm:text-right">
                Select a track to inspect core competencies, time investment,
                and lesson scope.
              </p>
            </div>

            {/* Sticky Pill Tabs: Borderless Soft Elevation */}
            <div className="flex flex-wrap items-center gap-2 pb-6 border-b border-slate-200/60">
              {[
                { key: "python", label: "Python Architecture" },
                { key: "math", label: "Math & Geometry for AI" },
                { key: "dl", label: "Deep Learning & LLMs" },
                { key: "stem", label: "STEM Academy (9th–12th & O/A-Level)" },
                { key: "board", label: "Board Exam Vault (550+)" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSuiteTab(tab.key as any)}
                  className={`px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-0 ${
                    suiteTab === tab.key
                      ? "bg-[#0F172A] text-[#00D2B4] shadow-md"
                      : "bg-white text-slate-700 hover:bg-slate-100 shadow-xs"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Dynamic Card for Selected Tab - Pure White on #f7f9fb */}
            <div className="mt-8 rounded-3xl bg-white p-8 sm:p-10 shadow-[0_14px_45px_-10px_rgba(15,23,42,0.06)] border-0">
              {suiteTab === "python" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-[#0F766E] font-bold">
                      <span>TRACK 01</span>
                      <span>•</span>
                      <span>12 UNITS · 18 HOURS</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      Python Architecture &amp; CPython Memory Layout
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      Learn how Python really works under the hood. Master
                      PyObject structs, reference counting, pointer arrays in
                      lists, generator internals with O(1) memory, and
                      asynchronous concurrency.
                    </p>
                    <div className="space-y-2 pt-2 text-xs font-mono text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="text-[#00D2B4] font-bold">✓</span>
                        <span>
                          PyObject memory layout &amp; refcount garbage
                          collection
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#00D2B4] font-bold">✓</span>
                        <span>
                          Dunder protocols (__iter__, __next__, __getitem__)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#00D2B4] font-bold">✓</span>
                        <span>
                          Asyncio event loop &amp; coroutine mechanics
                        </span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Link
                        href="/ai-ml/python"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-colors group border-0"
                      >
                        <span>Read Python Track Notes</span>
                        <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#f7f9fb] rounded-2xl p-6 font-mono text-xs space-y-2 shadow-xs border-0">
                    <div className="text-slate-400 text-[10px] uppercase font-bold">
                      Concept Snapshot
                    </div>
                    <div className="text-[#0F172A] font-bold">
                      CPython Integer Struct Overhead:
                    </div>
                    <div className="bg-white shadow-xs p-4 rounded-xl text-[11px] space-y-1 border-0">
                      <div>8 Bytes: ob_refcnt (reference counter)</div>
                      <div>8 Bytes: ob_type (&amp;PyLong_Type pointer)</div>
                      <div>12 Bytes: ob_digit[0] (value 42 payload)</div>
                      <div className="font-bold text-[#00D2B4] pt-1">
                        Total: 28 Bytes for a single number!
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {suiteTab === "math" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-[#6B21A8] font-bold">
                      <span>TRACK 02</span>
                      <span>•</span>
                      <span>10 UNITS · 22 HOURS</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      Linear Algebra &amp; Geometric Spaces for AI
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      Every concept in AI is a direction in multidimensional
                      space. We teach geometric intuition for dot products,
                      projection, matrix transformations, eigenvalues, and
                      gradients.
                    </p>
                    <div className="space-y-2 pt-2 text-xs font-mono text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="text-[#8B5CF6] font-bold">✓</span>
                        <span>
                          Dot products as directional alignment &amp; cosine
                          similarity
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#8B5CF6] font-bold">✓</span>
                        <span>
                          Eigenvectors &amp; Principal Component Analysis (PCA)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#8B5CF6] font-bold">✓</span>
                        <span>
                          Jacobians &amp; multidimensional chain-rule calculus
                        </span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Link
                        href="/ai-ml/math-for-ai"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-colors group border-0"
                      >
                        <span>Read Math for AI Notes</span>
                        <span className="text-[#8B5CF6] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#f7f9fb] rounded-2xl p-6 font-mono text-xs space-y-2 shadow-xs border-0">
                    <div className="text-slate-400 text-[10px] uppercase font-bold">
                      Geometric Formulation
                    </div>
                    <div className="text-[#0F172A] font-bold">
                      Dot Product Equivalence:
                    </div>
                    <div className="bg-white shadow-xs p-4 rounded-xl text-[11px] space-y-1 border-0">
                      <div>
                        {
                          "\\mathbf{u} \\cdot \\mathbf{v} = \\sum_{i=1}^n u_i v_i"
                        }
                      </div>
                      <div>
                        {
                          "\\mathbf{u} \\cdot \\mathbf{v} = \\|\\mathbf{u}\\| \\|\\mathbf{v}\\| \\cos(\\theta)"
                        }
                      </div>
                      <div className="text-[#8B5CF6] font-bold pt-1">
                        Directly powers vector search &amp; attention
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {suiteTab === "dl" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-[#0F766E] font-bold">
                      <span>TRACK 05 &amp; 06</span>
                      <span>•</span>
                      <span>28 UNITS · 56 HOURS</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      Deep Learning Autograd &amp; Transformer LLMs
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      Construct computational graphs from scratch. Derive
                      reverse-mode automatic differentiation, implement
                      multi-head self-attention, and fine-tune with low-rank
                      adapters (LoRA).
                    </p>
                    <div className="space-y-2 pt-2 text-xs font-mono text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="text-[#00D2B4] font-bold">✓</span>
                        <span>
                          Autograd backward passes &amp; loss optimization
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#00D2B4] font-bold">✓</span>
                        <span>
                          Scaled dot-product attention &amp; rotary embeddings
                          (RoPE)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#00D2B4] font-bold">✓</span>
                        <span>
                          Dense vector RAG &amp; LoRA parameter-efficient tuning
                        </span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Link
                        href="/ai-ml/deep-learning"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-colors group border-0"
                      >
                        <span>Explore Deep Learning Notes</span>
                        <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#f7f9fb] rounded-2xl p-6 font-mono text-xs space-y-2 shadow-xs border-0">
                    <div className="text-slate-400 text-[10px] uppercase font-bold">
                      Transformer Block
                    </div>
                    <div className="text-[#0F172A] font-bold">
                      Self-Attention Equation:
                    </div>
                    <div className="bg-white shadow-xs p-4 rounded-xl text-[11px] space-y-1 border-0">
                      <div>
                        {
                          "\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V"
                        }
                      </div>
                      <div className="text-[#00D2B4] font-bold pt-1">
                        Tokens attend to tokens dynamically
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {suiteTab === "stem" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-[#047857] font-bold">
                      <span>STEM ACADEMY</span>
                      <span>•</span>
                      <span>MATRIC, FSC, O-LEVEL &amp; A-LEVEL</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      Core STEM: Physics, Calculus, Chemistry &amp; Biology
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      Complete secondary and higher secondary science curricula across Pakistani
                      National Boards (FBISE &amp; Punjab Boards) and Cambridge Assessment
                      International Education (O-Level 4024 &amp; A-Level 9709). Step-by-step
                      textbook solutions, classified past papers, and interactive 3D simulations.
                    </p>
                    <div className="space-y-2 pt-2 text-xs font-mono text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="text-[#059669] font-bold">✓</span>
                        <span>
                          Physics: Kinematics, vectors, electromagnetism, and wave superposition (5054 / 9702)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#059669] font-bold">✓</span>
                        <span>
                          Mathematics: Matrices, quadratics, calculus derivatives, and mechanics (4024 / 9709)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#059669] font-bold">✓</span>
                        <span>
                          Computer Science: Data representation, algorithms, OOP, and hardware (2210 / 9618)
                        </span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Link
                        href="/academy"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-colors group border-0"
                      >
                        <span>Explore STEM Academy</span>
                        <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#f7f9fb] dark:bg-[#121212] rounded-2xl p-6 font-mono text-xs space-y-4 shadow-xs border-0 dark:border dark:border-[#1F1F1F]">
                    <div>
                      <div className="text-slate-400 text-[10px] uppercase font-bold mb-2">
                        National Boards (Matric &amp; FSc)
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-center text-xs">
                        <Link
                          href="/academy/9th"
                          className="p-2.5 rounded-xl bg-white dark:bg-[#181818] shadow-2xs hover:bg-[#CCFBF1]/40 dark:hover:bg-[#202020] font-bold text-slate-800 dark:text-white dark:border dark:border-[#262626] transition-colors border-0"
                        >
                          9th Grade
                        </Link>
                        <Link
                          href="/academy/10th"
                          className="p-2.5 rounded-xl bg-white dark:bg-[#181818] shadow-2xs hover:bg-[#CCFBF1]/40 dark:hover:bg-[#202020] font-bold text-slate-800 dark:text-white dark:border dark:border-[#262626] transition-colors border-0"
                        >
                          10th Grade
                        </Link>
                        <Link
                          href="/academy/11th"
                          className="p-2.5 rounded-xl bg-white dark:bg-[#181818] shadow-2xs hover:bg-[#CCFBF1]/40 dark:hover:bg-[#202020] font-bold text-slate-800 dark:text-white dark:border dark:border-[#262626] transition-colors border-0"
                        >
                          11th (FSc I)
                        </Link>
                        <Link
                          href="/academy/12th"
                          className="p-2.5 rounded-xl bg-white dark:bg-[#181818] shadow-2xs hover:bg-[#CCFBF1]/40 dark:hover:bg-[#202020] font-bold text-slate-800 dark:text-white dark:border dark:border-[#262626] transition-colors border-0"
                        >
                          12th (FSc II)
                        </Link>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 dark:border-[#1F1F1F]">
                      <div className="text-[#00A890] dark:text-[#00D2B4] text-[10px] uppercase font-bold mb-2 flex items-center justify-between">
                        <span>Cambridge International (CAIE)</span>
                        <span className="text-[9px] bg-teal-50 dark:bg-[#00D2B4]/15 px-1.5 py-0.5 rounded text-[#00A890] dark:text-[#00D2B4] font-bold">
                          NEW
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-center text-xs">
                        <Link
                          href="/academy/o-level"
                          className="p-2.5 rounded-xl bg-white dark:bg-[#181818] shadow-2xs hover:bg-[#CCFBF1]/40 dark:hover:bg-[#202020] font-bold text-slate-800 dark:text-white dark:border dark:border-[#262626] transition-colors border-0"
                        >
                          O-Level / IGCSE
                        </Link>
                        <Link
                          href="/academy/a-level"
                          className="p-2.5 rounded-xl bg-white dark:bg-[#181818] shadow-2xs hover:bg-[#CCFBF1]/40 dark:hover:bg-[#202020] font-bold text-slate-800 dark:text-white dark:border dark:border-[#262626] transition-colors border-0"
                        >
                          A-Level (AS &amp; A2)
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {suiteTab === "board" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 font-mono text-xs text-[#B45309] font-bold">
                      <span>BOARD PREP VAULT</span>
                      <span>•</span>
                      <span>550+ MCQS &amp; PAIRING SCHEMES</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      Pakistani Board Exam Prep (FBISE &amp; Punjab Boards)
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-sans">
                      Structured preparation for Matric and Intermediate exams.
                      Official pairing schemes, past-paper repeated MCQs,
                      formula vaults, and topper paper presentation strategies.
                    </p>
                    <div className="space-y-2 pt-2 text-xs font-mono text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="text-[#FBB05B] font-bold">✓</span>
                        <span>
                          550+ chapter-wise interactive MCQs with instant SLO
                          derivations
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#FBB05B] font-bold">✓</span>
                        <span>
                          Official 2026 pairing schemes for FBISE and all Punjab
                          boards
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#FBB05B] font-bold">✓</span>
                        <span>
                          Formula vaults and cut-marker heading presentation
                          guides
                        </span>
                      </div>
                    </div>
                    <div className="pt-4">
                      <Link
                        href="/academy/exam-prep"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-colors group border-0"
                      >
                        <span>Open Board Prep Portal</span>
                        <span className="text-[#FBB05B] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#f7f9fb] dark:bg-[#121212] rounded-2xl p-6 font-mono text-xs space-y-2 shadow-xs border-0 dark:border dark:border-[#1F1F1F]">
                    <div className="text-slate-400 text-[10px] uppercase font-bold">
                      Supported Boards
                    </div>
                    <div className="bg-white dark:bg-[#181818] shadow-xs p-4 rounded-xl text-[11px] space-y-1 border-0 dark:border dark:border-[#222222] dark:text-slate-300">
                      <div>Federal Board (FBISE Islamabad)</div>
                      <div>Punjab Boards (BISE Lahore, Rawalpindi, Multan)</div>
                      <div>Khyber Pakhtunkhwa &amp; Sindh Boards</div>
                      <div className="text-[#047857] dark:text-[#00D2B4] font-bold pt-1">
                        Aligned with latest SLO syllabus
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* =========================================================================
            6. THE FOUR PLATFORM GATEWAYS (CLEAN BORDERLESS ROWS)
           ========================================================================= */}
        <section className="bg-white dark:bg-[#000000] border-b border-slate-200/60 dark:border-[#1F1F1F]">
          <div className="border-b border-slate-100 dark:border-[#1F1F1F] hover:bg-[#f7f9fb] dark:hover:bg-[#121212] transition-colors">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1 max-w-2xl">
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#00D2B4]">
                  PLATFORM HUB 01
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  Interactive AI Lab (33+ Workstations)
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-sans">
                  Directly manipulate 3D eigenvalues, interact with real-time
                  neural boundaries, inspect quantization loss, and tune LoRA
                  adapters.
                </p>
              </div>
              <Link
                href="/ai-lab"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#181818] dark:hover:bg-[#222222] dark:border dark:border-[#262626] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all shadow-xs hover:shadow-md whitespace-nowrap self-start md:self-auto group border-0"
              >
                <span>Launch AI Lab</span>
                <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="border-b border-slate-100 dark:border-[#1F1F1F] hover:bg-[#f7f9fb] dark:hover:bg-[#121212] transition-colors">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1 max-w-2xl">
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#059669] dark:text-[#00D2B4]">
                  PLATFORM HUB 02
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  STEM Academy &amp; Board Prep
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-sans">
                  Rigorous STEM foundations across National Boards (Matric &amp; FSc) and
                  Cambridge International (O-Level 4024 &amp; A-Level 9709), with interactive 3D simulations
                  and classified topical past papers.
                </p>
              </div>
              <Link
                href="/academy"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#181818] dark:hover:bg-[#222222] dark:border dark:border-[#262626] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all shadow-xs hover:shadow-md whitespace-nowrap self-start md:self-auto group border-0"
              >
                <span>Explore Academy</span>
                <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="border-b border-slate-100 dark:border-[#1F1F1F] hover:bg-[#f7f9fb] dark:hover:bg-[#121212] transition-colors">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1 max-w-2xl">
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#8B5CF6] dark:text-[#A78BFA]">
                  PLATFORM HUB 03
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  Practice Arena
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-sans">
                  Implement vector dot products, derive cross-entropy
                  backpropagation, and code neural forward passes with live test
                  evaluation.
                </p>
              </div>
              <Link
                href="/practice"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#181818] dark:hover:bg-[#222222] dark:border dark:border-[#262626] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all shadow-xs hover:shadow-md whitespace-nowrap self-start md:self-auto group border-0"
              >
                <span>Enter Practice Arena</span>
                <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="border-b border-slate-100 dark:border-[#1F1F1F] hover:bg-[#f7f9fb] dark:hover:bg-[#121212] transition-colors">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1 max-w-2xl">
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#B45309] dark:text-[#FBB05B]">
                  PLATFORM HUB 04
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  2026 AI &amp; STEM Roadmap
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-sans">
                  Stage 0 to Stage 5 complete learning sequence, connecting
                  high-school mathematics and physics directly to modern LLM
                  engineering.
                </p>
              </div>
              <Link
                href="/roadmap"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#181818] dark:hover:bg-[#222222] dark:border dark:border-[#262626] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all shadow-xs hover:shadow-md whitespace-nowrap self-start md:self-auto group border-0"
              >
                <span>View Full Roadmap</span>
                <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="hover:bg-[#f7f9fb] dark:hover:bg-[#121212] transition-colors">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1 max-w-2xl">
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#00D2B4]">
                  PLATFORM HUB 05
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white">
                  Concept Library &amp; Book Index
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-sans">
                  The first-principles A–Z reference index of definitions, building blocks, and theorems.
                  Connects textbook science and mathematics to higher-dimensional geometry, linear algebra, and real-world engineering.
                </p>
              </div>
              <Link
                href="/concepts"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-[#181818] dark:hover:bg-[#222222] dark:border dark:border-[#262626] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white transition-all shadow-xs hover:shadow-md whitespace-nowrap self-start md:self-auto group border-0"
              >
                <span>Browse Concept Index</span>
                <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                  →
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            7. FREQUENTLY ASKED QUESTIONS (ACCORDION IN BORDERLESS ELEVATED CARD)
           ========================================================================= */}
        <section className="bg-[#f7f9fb] dark:bg-[#000000] pt-16 pb-8 sm:pt-24 sm:pb-12 px-6">
          <div className="mx-auto max-w-4xl space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="rounded-3xl bg-white dark:bg-[#0D0D0D] p-6 sm:p-10 shadow-[0_12px_45px_-10px_rgba(15,23,42,0.06)] border-0 dark:border dark:border-[#1F1F1F] divide-y divide-slate-100 dark:divide-[#1F1F1F]">
              {[
                {
                  q: "What can I use for free?",
                  a: "Explore the open-access lessons, interactive labs and board practice without a subscription. Optional advanced tools, including AI Tutor Pro, have paid plans.",
                },
                {
                  q: "How does the code execute without any servers?",
                  a: "All Python and numerical code runs directly inside your browser via Pyodide WebAssembly. When you click 'Run', your device executes the code in a dedicated Web Worker thread with authentic stdout, stderr, and execution timings.",
                },
                {
                  q: "How are Pakistani board pairing schemes and MCQs aligned?",
                  a: "Our exam prep is organized around Federal Board (FBISE) and Punjab Board subjects and topics. Worked explanations are provided where available and expanded as the curriculum grows.",
                },
                {
                  q: "What makes this different from generic AI courses?",
                  a: "Most AI courses teach high-level API wrapper calls or superficial library imports. We derive every concept from first principles: CPython heap memory layouts, vector geometry, reverse-mode autograd compute graphs, and multi-head attention matrices.",
                },
              ].map((item, idx) => (
                <div key={idx} className="py-5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left flex items-center justify-between text-base font-bold text-[#0F172A] dark:text-white hover:text-[#00D2B4] dark:hover:text-[#00D2B4] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="font-mono text-xl text-slate-400 dark:text-slate-500">
                      {openFaq === idx ? "−" : "+"}
                    </span>
                  </button>
                  {openFaq === idx && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            8. HIGH-IMPACT BOTTOM CTA BANNER (ROUNDED BLACK CARD WITH FAQ-MATCHED BG)
           ========================================================================= */}
        <section className="bg-[#f7f9fb] dark:bg-[#000000] pt-8 pb-16 sm:pt-12 sm:pb-24 px-6">
          <div className="mx-auto max-w-7xl rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A] dark:from-[#091017] dark:via-[#070D12] dark:to-[#04070A] dark:border dark:border-[#1F1F1F] text-white py-16 sm:py-20 px-6 sm:px-12 text-center shadow-2xl shadow-slate-900/15 relative overflow-hidden">
            <div className="mx-auto max-w-3xl space-y-6 relative z-10">
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight uppercase leading-tight">
                Build Real Intelligence.
                <br />
                <span className="text-[#00D2B4]">From First Principles.</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto font-sans leading-relaxed">
                Join students, engineers, and researchers exploring
                the mathematics, systems, and algorithms shaping modern
                artificial intelligence.
              </p>
              <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/ai-ml/python"
                  className="rounded-xl bg-[#00D2B4] hover:bg-[#00baa0] px-8 py-4 text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A] transition-all shadow-lg shadow-[#00D2B4]/25 border-0 group"
                >
                  <span>Begin Learning Free</span>
                  <span className="ml-1 inline-block group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
                <Link
                  href="/ai-lab"
                  className="rounded-xl bg-white/10 hover:bg-white/15 px-7 py-3.5 text-xs font-mono font-bold uppercase tracking-wider text-white border-0 transition-all"
                >
                  Explore 33+ Workstations
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
