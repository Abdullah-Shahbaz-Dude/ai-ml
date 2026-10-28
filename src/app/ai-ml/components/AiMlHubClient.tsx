"use client";

import Link from "next/link";
import { useState } from "react";

export type CurriculumTrack = {
  num: string;
  badge: string;
  title: string;
  scope: string;
  desc: string;
  href: string;
  highlights: string[];
  category: "bedrock" | "intelligence" | "frontier";
};

const ALL_TRACKS: CurriculumTrack[] = [
  {
    num: "01",
    badge: "TRACK 01 • FOUNDATIONS",
    title: "Python Architecture & Computational Bedrock",
    scope: "32 UNITS · 18 HOURS · IN-BROWSER PYODIDE",
    desc: "Master Python from first principles. Inspect CPython memory layouts, PyObject pointer arrays, reference counting, memory-efficient generators, and asynchronous concurrency.",
    href: "/ai-ml/python",
    highlights: [
      "PyObject memory allocation & reference counting garbage collection",
      "Dunder protocols (__iter__, __next__, __getitem__, __call__)",
      "Asyncio event loops, coroutine mechanics, and thread pools",
    ],
    category: "bedrock",
  },
  {
    num: "02",
    badge: "TRACK 02 • MATHEMATICAL FOUNDATIONS",
    title: "Linear Algebra & Geometric Spaces for AI",
    scope: "28 UNITS · 22 HOURS · MATRIX CALCULUS",
    desc: "Develop intuitive geometric mastery over vector spaces, dot products, projections, matrix transformations, eigenvalues, Singular Value Decomposition (SVD), and multivariate gradients.",
    href: "/ai-ml/math-for-ai",
    highlights: [
      "Vector spaces, basis spans, and geometric orthogonal projections",
      "Eigenvector decompositions and SVD dimensional compression",
      "Multivariate chain rule, Jacobians, and gradient descent optimization",
    ],
    category: "bedrock",
  },
  {
    num: "03",
    badge: "TRACK 03 • DATA SYSTEMS",
    title: "Data Handling, Ingestion & Preprocessing",
    scope: "16 UNITS · 12 HOURS · ETL & PIPELINES",
    desc: "Build resilient data preprocessing pipelines: feature normalization, categorical encoding, missing value imputation, schema validation, and high-throughput data loading.",
    href: "/ai-ml/data-handling",
    highlights: [
      "Missing data strategies: imputation, masking, and variance preservation",
      "Feature scaling, target encoding, and outlier sensitivity bounds",
      "High-throughput batching and data streaming pipelines",
    ],
    category: "bedrock",
  },
  {
    num: "04",
    badge: "TRACK 04 • STATISTICAL LEARNING",
    title: "Classical Machine Learning & Loss Surfaces",
    scope: "36 UNITS · 26 HOURS · CLASSICAL & MODERN",
    desc: "Study machine learning from statistical bedrock: linear and logistic regression, decision trees, random forests, boosting ensembles, loss landscapes, and regularization bounds.",
    href: "/ai-ml/machine-learning",
    highlights: [
      "Ordinary least squares derivation and convex loss formulations",
      "L1 Lasso vs. L2 Ridge sparsity proofs and bias-variance tradeoff",
      "Ensemble mechanics: bagging, random forests, and gradient boosting",
    ],
    category: "intelligence",
  },
  {
    num: "05",
    badge: "TRACK 05 • NEURAL ARCHITECTURES",
    title: "Deep Learning, Backpropagation & Transformers",
    scope: "42 UNITS · 32 HOURS · PYTORCH & COMPUTE",
    desc: "Construct reverse-mode automatic differentiation from scratch, implement convolutional networks, and master self-attention matrices and Transformer decoder blocks.",
    href: "/ai-ml/deep-learning",
    highlights: [
      "Reverse-mode autograd: computational DAGs and tape backpropagation",
      "2D Convolution kernels, receptive fields, and residual connections",
      "Scaled dot-product attention, multi-head projections, and causal masking",
    ],
    category: "intelligence",
  },
  {
    num: "06",
    badge: "TRACK 06 • ALGORITHMIC EFFICIENCY",
    title: "Data Structures & Algorithmic Complexity",
    scope: "24 UNITS · 16 HOURS · COMPUTATIONAL THINKING",
    desc: "Understand algorithmic efficiency in production AI systems: asymptotic Big-O analysis, priority queues, binary search trees, graph traversal, and dynamic programming.",
    href: "/ai-ml/dsa",
    highlights: [
      "Asymptotic time and spatial complexity bounds (Big-O, Big-Omega)",
      "Priority queues, binary heaps, and Top-K similarity retrievers",
      "Graph traversals (BFS, DFS, Dijkstra) and shortest-path formulations",
    ],
    category: "intelligence",
  },
  {
    num: "07",
    badge: "TRACK 07 • FRONTIER AI",
    title: "Generative AI, Large Language Models & RAG",
    scope: "25 UNITS · 20 HOURS · FRONTIER LLM STACK",
    desc: "Implement modern LLM systems: tokenization mechanics, dense vector embeddings, semantic chunking, Retrieval-Augmented Generation (RAG), and agentic tool invocation.",
    href: "/ai-ml/generative-ai-llms",
    highlights: [
      "Byte-Pair Encoding (BPE), vocabulary distributions, and temperature sampling",
      "Vector embedding databases and cosine similarity search algorithms",
      "RAG architectures: hybrid retrieval, re-ranking, and context synthesis",
    ],
    category: "frontier",
  },
  {
    num: "08",
    badge: "TRACK 08 • PRODUCTION SYSTEMS",
    title: "AI Engineering, Model Serving & MLOps",
    scope: "20 UNITS · 18 HOURS · PRODUCTION ML",
    desc: "Bridge research prototypes to reliable production scale: model quantization (FP16/INT8), containerized inference serving, GPU resource management, and drift observability.",
    href: "/ai-ml/ai-engineering",
    highlights: [
      "Post-training quantization: scale factors, zero points, and INT8 inference",
      "Low-latency serving architectures and GPU memory utilization",
      "Data drift detection, model evaluation loops, and system observability",
    ],
    category: "frontier",
  },
  {
    num: "09",
    badge: "TRACK 09 • INFRASTRUCTURE",
    title: "Backend Engineering, Linux & Microservices",
    scope: "18 UNITS · 14 HOURS · LINUX & SERVICES",
    desc: "The systems engineering behind AI: Linux kernel daemons, process permissions, cron automation, asynchronous networking, and high-performance FastAPI microservices.",
    href: "/ai-ml/backend-engineering",
    highlights: [
      "Linux shell pipelines, file permissions, and daemon management",
      "Cron job automation, systemd services, and background scheduling",
      "High-throughput REST and streaming endpoints with FastAPI",
    ],
    category: "frontier",
  },
  {
    num: "10",
    badge: "TRACK 10 • DOMAIN SPECIALIZATIONS",
    title: "AI Specializations: Computer Vision & NLP",
    scope: "16 UNITS · 14 HOURS · SPECIALIZED DOMAINS",
    desc: "Apply deep neural models to specialized perception tasks: bounding-box object detection, semantic segmentation, sequence classification, and language transformers.",
    href: "/ai-ml/ai-specializations",
    highlights: [
      "Object detection pipelines: anchor boxes, IoU, and non-max suppression",
      "Semantic segmentation and spatial feature preservation",
      "Sequence-to-sequence tokenizers and transformer fine-tuning",
    ],
    category: "frontier",
  },
];

export default function AiMlHubClient() {
  const [filterCategory, setFilterCategory] = useState<
    "all" | "bedrock" | "intelligence" | "frontier"
  >("all");

  const visibleTracks =
    filterCategory === "all"
      ? ALL_TRACKS
      : ALL_TRACKS.filter((t) => t.category === filterCategory);

  return (
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL HERO SECTION (HOMEPAGE EDITORIAL ALIGNED)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {" "}
            {/* Massive Bold Headlines (Exact Homepage Structure: 3 Lines) */}
            <div className="space-y-1 sm:space-y-2 max-w-6xl">
              <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
                Decode
              </h1>
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>Artificial</span>
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  intelligence.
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
                  A university-grade, open curriculum spanning modern Python
                  architecture, vector geometry, deep neural compute graphs,
                  generative LLMs, and scalable production systems.
                </p>
              </div>

              {/* Action Buttons: Obsidian Pill + White Pill */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <Link
                  href="/ai-ml/python"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>Start Track 01: Python</span>
                  <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
                <a
                  href="#tracks"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-all hover:bg-slate-50 shadow-sm active:scale-95 border-0 cursor-pointer"
                >
                  <span>See All Tracks</span>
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
                350+
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Interactive Lessons
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                10
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Curriculum Tracks
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
                33+
              </div>
              <div className="text-xs uppercase text-slate-500 mt-1">
                Visual Workstations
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
            3. HOW IT WORKS: THE 3-STAGE FIRST-PRINCIPLES JOURNEY (BORDERLESS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 bg-white py-16 sm:py-24 px-6">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl mb-12 space-y-2">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                The Three-Stage Learning Journey
              </h2>
              <p className="text-base text-slate-600 font-sans">
                From elementary bedrock and vector geometry to self-attention
                and production infrastructure.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Step 1 */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">01</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#CCFBF1] text-[#0F766E] font-bold text-[10px]">
                    Stage 1
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Build the Bedrock
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Inspect CPython heap layouts, pointer arrays, matrix vector
                  geometry, and data transformation pipelines without black
                  boxes.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#0F766E] font-semibold">
                  Tracks 01, 02 &amp; 03
                </div>
              </div>

              {/* Step 2 */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">02</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#F3E8FF] text-[#6B21A8] font-bold text-[10px]">
                    Stage 2
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Derive Neural Graphs
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Construct reverse-mode automatic differentiation from scratch,
                  implement self-attention matrices, and optimize loss
                  functions.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#6B21A8] font-semibold">
                  Tracks 04, 05 &amp; 06
                </div>
              </div>

              {/* Step 3 */}
              <div className="rounded-2xl bg-[#f7f9fb] p-7 space-y-4 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all border-0">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-2xl font-black text-[#0F172A]">03</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] font-bold text-[10px]">
                    Stage 3
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  Scale Frontier Systems
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  Deploy generative RAG pipelines, quantize models for edge
                  serving, configure Linux daemons, and manage GPU inference
                  budgets.
                </p>
                <div className="pt-2 text-[11px] font-mono text-[#B45309] font-semibold">
                  Tracks 07, 08, 09 &amp; 10
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. COMPLETE CURRICULUM DIRECTORY (CLEAN, BORDERLESS WHITE CARDS)
           ========================================================================= */}
        <section
          id="tracks"
          className="border-b border-slate-200/60 bg-[#f7f9fb] py-16 sm:py-24 px-6"
        >
          <div className="mx-auto max-w-7xl">
            {/* Header and Filter Row */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A]">
                  Curriculum Tracks
                </h2>
                <p className="text-sm text-slate-600 font-sans mt-2">
                  Select a track to inspect core competencies, time investment,
                  and lesson scope.
                </p>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: "all", label: "All Tracks (10)" },
                  { key: "bedrock", label: "Bedrock" },
                  { key: "intelligence", label: "Neural Intelligence" },
                  { key: "frontier", label: "Frontier Systems" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilterCategory(tab.key as any)}
                    className={`px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-0 ${
                      filterCategory === tab.key
                        ? "bg-[#0F172A] text-[#00D2B4] shadow-md"
                        : "bg-white text-slate-700 hover:bg-slate-100 shadow-xs"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List of Tracks: Elevated Pure White Surfaces on #f7f9fb */}
            <div className="space-y-6">
              {visibleTracks.map((track) => (
                <div
                  key={track.num}
                  className="rounded-3xl bg-white p-8 sm:p-10 shadow-[0_12px_45px_-10px_rgba(15,23,42,0.06)] border-0 transition-all hover:shadow-[0_16px_50px_-10px_rgba(15,23,42,0.1)] group"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Left Column: Track Meta, Title, and Scope */}
                    <div className="lg:col-span-8 space-y-4">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#0F766E] font-bold">
                        <span className="text-[#0F172A] text-lg font-black">
                          {track.num}
                        </span>
                        <span>•</span>
                        <span>{track.badge}</span>
                        <span>•</span>
                        <span className="text-slate-400 font-normal">
                          {track.scope}
                        </span>
                      </div>

                      <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] group-hover:text-[#00D2B4] transition-colors">
                        {track.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed font-sans">
                        {track.desc}
                      </p>

                      <div className="space-y-2 pt-2 text-xs font-mono text-slate-700">
                        {track.highlights.map((h, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className="text-[#00D2B4] font-bold shrink-0">
                              ✓
                            </span>
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Column: Prominent Action Button */}
                    <div className="lg:col-span-4 flex flex-col sm:items-end justify-center lg:border-l lg:border-slate-100 lg:pl-8">
                      <Link
                        href={track.href}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-6 py-4 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all group-hover:scale-105 group border-0 cursor-pointer w-full sm:w-auto"
                      >
                        <span>Explore Track</span>
                        <span className="text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            5. VISUAL SIMULATOR & STEM BRIDGES (MATCHING HOMEPAGE LAB CALLOUT)
           ========================================================================= */}
        <section className="bg-white py-16 sm:py-20 px-6 border-t border-slate-200/60">
          <div className="mx-auto max-w-7xl">
            <div className="rounded-3xl bg-[#0F172A] p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="px-3 py-1 rounded-full bg-slate-800 text-[#00D2B4] font-mono text-xs font-bold uppercase tracking-wider inline-block">
                  Hands-On Interactive Laboratory
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Verify Mathematical Concepts Visually.
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-sans">
                  No installation or cloud billing required. Step directly into
                  33+ interactive workstations to explore Attention QKV
                  heatmaps, LoRA low-rank decomposition, INT8 quantization loss,
                  and 3D eigenvector geometry.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <Link
                    href="/ai-lab"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] hover:bg-[#00baa0] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] shadow-md transition-all cursor-pointer"
                  >
                    <span>Launch 33+ AI Workstations</span>
                    <span>→</span>
                  </Link>
                  <Link
                    href="/practice"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all cursor-pointer"
                  >
                    <span>Practice Arena Drills</span>
                    <span>→</span>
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
