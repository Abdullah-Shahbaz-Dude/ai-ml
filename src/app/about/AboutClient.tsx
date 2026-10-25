"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ArrowRight,
  ExternalLink,
  Layers,
  BookOpen,
  Compass,
  Terminal,
} from "lucide-react";

export default function AboutClient() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const contactEmail = "abdullah.shahbaz@firstprinciplesai.com";

  const handleCopyEmail = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      {/* =========================================================================
          1. BOLD, MONUMENTAL HERO (IDENTICAL TO WHOLE WEBSITE BRAND DESIGN)
         ========================================================================= */}
      <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl">
          {/* Eyebrow Brand Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#00D2B4] animate-pulse" />
            <span>Origin &amp; Mission • Theory of Intelligence</span>
          </div>

          {/* Massive Oversized Bold Typography */}
          <div className="mt-5 space-y-1 sm:space-y-2 max-w-6xl">
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
              Demystifying
            </h1>
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex flex-wrap items-baseline gap-4">
              <span>Intelligence.</span>
              <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                from first principles.
              </span>
            </h1>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9]">
              For Thinkers &amp; Builders.
            </h1>
          </div>

          {/* Asymmetric Subtitle & Action Grid */}
          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-6 sm:pt-8">
            <div className="lg:col-span-8">
              <p className="text-lg sm:text-xl font-medium text-slate-700 leading-snug max-w-3xl">
                We believe artificial intelligence is not empirical magic or corporate alchemy. It is continuous mathematical physics — phase spaces, energy landscapes, and linear transformations — engineered to run on physical silicon.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-3">
              <Link
                href="/ai-ml"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-xs"
              >
                <span>Curriculum</span>
                <span className="text-[#00D2B4]">→</span>
              </Link>
              <Link
                href="/ai-lab"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#0F172A] border border-slate-200/80 shadow-2xs hover:border-[#00D2B4] hover:bg-slate-50 transition-all"
              >
                <span>33+ Labs</span>
                <span className="text-[#00D2B4]">●</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. STANDALONE HIGH-TRUST 4-DISCIPLINE METRICS BAR
         ========================================================================= */}
      <section className="border-b border-slate-200/60 bg-white py-8 px-6 font-mono shadow-2xs">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="border-l-[3px] border-[#00D2B4] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              350+
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Curriculum Lessons
            </div>
          </div>
          <div className="border-l-[3px] border-[#8B5CF6] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              33+
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Interactive WebGL Labs
            </div>
          </div>
          <div className="border-l-[3px] border-[#FBB05B] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              50+
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Annotated Papers
            </div>
          </div>
          <div className="border-l-[3px] border-[#52C69D] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
              0
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1">
              Paywalls • Free Forever
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN CONTENT: HARMONIZED TYPOGRAPHY & DESIGN SYSTEM
         ========================================================================= */}
      <main className="mx-auto max-w-7xl px-6 py-16 space-y-20 sm:space-y-24">
        {/* =========================================================================
            SECTION A: THE INTELLECTUAL GENESIS / ORIGIN ESSAY
           ========================================================================= */}
        <section className="border-b border-slate-200/80 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                The Intellectual Genesis
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
                Why I’m Learning and Teaching AI as a Physicist
              </h2>
              <p className="font-mono text-xs text-slate-500">
                From statistical mechanics to modern neural foundation models.
              </p>
            </div>

            <div className="lg:col-span-8 space-y-6 text-slate-700 leading-relaxed text-base sm:text-lg">
              <p>
                I studied physics. In university laboratories, you learn to see the world not as disjointed facts to memorize, but as dynamic conservation laws, phase spaces, and energy minimization. You build an instinctive respect for continuous geometry, symmetries, and first principles.
              </p>
              <p>
                When I first encountered modern machine learning, I was struck by how it was commonly taught: disjointed software recipes, imported libraries, and empirical alchemy where practitioners tweak hyperparameters until a validation metric drops.
              </p>

              {/* Callout Quote - Harmonized with Editorial Serif */}
              <div className="border-l-4 border-[#00D2B4] bg-teal-50/60 p-6 rounded-r-2xl">
                <p className="font-serif italic text-lg sm:text-xl text-[#0F172A] leading-relaxed">
                  “Gradient descent is simply Brownian motion descending a dissipative potential well. Self-attention is modern continuous Hopfield energy minimization. Diffusion models are literally time-reversed non-equilibrium thermodynamics.”
                </p>
              </div>

              <p>
                I took a deliberate detour into full-stack software and distributed backend engineering. That taught me product discipline, execution speed, and systems architecture. But I wanted the deeper <em>“why”</em>: the exact mathematics and physical intuition behind scalable intelligence.
              </p>
              <p>
                <strong className="text-[#0F172A]">Theory of Intelligence</strong> is the living, public embodiment of that pursuit. It exists to bridge the gap between abstract academic papers and concrete engineering reality — 100% open, transparent, and derived from first principles.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION B: THE FOUR BEDROCK PILLARS (TITLE CASE H2 & NUMBERED LIST)
           ========================================================================= */}
        <section className="border-b border-slate-200/80 pb-16 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                Our Structural Framework
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                The Four Bedrock Pillars
              </h2>
            </div>
            <p className="text-sm text-slate-500 font-mono max-w-md">
              Every lesson, interactive lab, and research deconstruction rests on four foundational tenets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {/* Pillar 01 */}
            <div className="space-y-3 border-t border-slate-200/80 pt-6">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 font-mono text-xs font-bold text-[#0F766E] border border-teal-200">
                  01
                </span>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  Mathematical Rigor
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">
                Derivation, Never Memorization
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                No black-box shortcuts. We derive backpropagation from the multivariable chain rule, uncover Singular Value Decomposition from orthogonal basis projections, and analyze transformers through continuous energy landscapes.
              </p>
              <div className="font-mono text-xs font-bold text-[#0F766E]">
                100% Equation Translucency
              </div>
            </div>

            {/* Pillar 02 */}
            <div className="space-y-3 border-t border-slate-200/80 pt-6">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 font-mono text-xs font-bold text-indigo-700 border border-indigo-200">
                  02
                </span>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Visual Intuition
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">
                Interactive Visual Simulation First
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Static textbooks fail to convey dynamic transformations. Our 33+ interactive WebGL and canvas simulations allow you to twist matrix eigenvalues, inject momentum into loss landscapes, and visualize attention matrices in real time.
              </p>
              <div className="font-mono text-xs font-bold text-indigo-700">
                33+ Client-Side Labs
              </div>
            </div>

            {/* Pillar 03 */}
            <div className="space-y-3 border-t border-slate-200/80 pt-6">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 font-mono text-xs font-bold text-amber-700 border border-amber-200">
                  03
                </span>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-700">
                  Engineering Reality
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">
                Production Systems &amp; Hardware Scale
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Real AI does not run in a vacuum. We inspect GPU memory bandwidth limits, arithmetic intensity, exact VRAM math of the KV-cache, PagedAttention paging algorithms, and zero-latency LoRA weight merging.
              </p>
              <div className="font-mono text-xs font-bold text-amber-700">
                Silicon &amp; Distributed Scale
              </div>
            </div>

            {/* Pillar 04 */}
            <div className="space-y-3 border-t border-slate-200/80 pt-6">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 font-mono text-xs font-bold text-emerald-700 border border-emerald-200">
                  04
                </span>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Educational Equity
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">
                Free Foundations from Board to Research
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Democratizing world-class education means supporting students from high-school board curricula (Matric &amp; FSc Physics, Math, CS) all the way to reading seminal landmark papers from Vaswani, He, and Goodfellow.
              </p>
              <div className="font-mono text-xs font-bold text-emerald-700">
                Official STEM &amp; Papers Vault
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION C: ECOSYSTEM ARCHITECTURE (HARMONIZED ROUNDED-2XL CARDS)
           ========================================================================= */}
        <section className="border-b border-slate-200/80 pb-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                Ecosystem Architecture
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                How the Platform Connects
              </h2>
            </div>
            <p className="text-sm text-slate-500 font-mono max-w-md">
              An integrated, step-by-step pathway from foundational mathematical laws to high-throughput generative systems.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Link
              href="/academy"
              className="group p-5 border-t-2 border-[#0F766E] bg-white rounded-2xl border border-slate-200/80 hover:border-[#0F766E] hover:shadow-md transition-all space-y-2 shadow-2xs"
            >
              <div className="font-mono text-xs font-bold text-[#0F766E]">STAGE 01</div>
              <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#0F766E] transition-colors">
                STEM Bedrock
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Matric &amp; FSc board textbooks, classical physics vectors, and calculus.
              </p>
              <div className="pt-2 font-mono text-[11px] text-slate-400">/academy →</div>
            </Link>

            <Link
              href="/ai-ml/math-for-ai"
              className="group p-5 border-t-2 border-indigo-600 bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-600 hover:shadow-md transition-all space-y-2 shadow-2xs"
            >
              <div className="font-mono text-xs font-bold text-indigo-600">STAGE 02</div>
              <div className="text-sm font-bold text-[#0F172A] group-hover:text-indigo-600 transition-colors">
                Math &amp; Python
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Linear algebra, multivariate gradients, SVD, and pure Python autograd.
              </p>
              <div className="pt-2 font-mono text-[11px] text-slate-400">/ai-ml/math-for-ai →</div>
            </Link>

            <Link
              href="/ai-lab"
              className="group p-5 border-t-2 border-[#00D2B4] bg-white rounded-2xl border border-slate-200/80 hover:border-[#00D2B4] hover:shadow-md transition-all space-y-2 shadow-2xs"
            >
              <div className="font-mono text-xs font-bold text-teal-600">STAGE 03</div>
              <div className="text-sm font-bold text-[#0F172A] group-hover:text-teal-600 transition-colors">
                Interactive Labs
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                33+ GPU WebGL simulations manipulating loss surfaces and tensors in real time.
              </p>
              <div className="pt-2 font-mono text-[11px] text-slate-400">/ai-lab →</div>
            </Link>

            <Link
              href="/papers"
              className="group p-5 border-t-2 border-amber-600 bg-white rounded-2xl border border-slate-200/80 hover:border-amber-600 hover:shadow-md transition-all space-y-2 shadow-2xs"
            >
              <div className="font-mono text-xs font-bold text-amber-600">STAGE 04</div>
              <div className="text-sm font-bold text-[#0F172A] group-hover:text-amber-600 transition-colors">
                Papers Vault
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Landmark breakthrough papers &amp; canon computer science hard copies.
              </p>
              <div className="pt-2 font-mono text-[11px] text-slate-400">/papers →</div>
            </Link>

            <Link
              href="/blog"
              className="group p-5 border-t-2 border-emerald-600 bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-600 hover:shadow-md transition-all space-y-2 shadow-2xs"
            >
              <div className="font-mono text-xs font-bold text-emerald-600">STAGE 05</div>
              <div className="text-sm font-bold text-[#0F172A] group-hover:text-emerald-600 transition-colors">
                Research Blog
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Distill-grade mathematical deep dives and hardware systems engineering.
              </p>
              <div className="pt-2 font-mono text-[11px] text-slate-400">/blog →</div>
            </Link>
          </div>
        </section>

        {/* =========================================================================
            SECTION D: THE FIRST-PRINCIPLES MANIFESTO (TITLE CASE H2)
           ========================================================================= */}
        <section className="border-b border-slate-200/80 pb-16 space-y-8">
          <div className="space-y-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Our Guiding Tenets
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
              The First-Principles Manifesto
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            <div className="space-y-2.5 border-l-2 border-[#0F766E] pl-5">
              <div className="font-mono text-xs font-bold text-[#0F766E]">
                I • FEYNMAN’S CRITERION
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                “What I cannot create, I do not understand.”
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                If you cannot build a neural network backward pass, a multi-head attention matrix, or an autograd DAG from scratch with basic arithmetic, you do not truly understand it.
              </p>
            </div>

            <div className="space-y-2.5 border-l-2 border-indigo-600 pl-5">
              <div className="font-mono text-xs font-bold text-indigo-700">
                II • GEOMETRY OVER ALCHEMY
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Geometric Intuition Precedes Formal Notation
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Equations are compact summaries of geometric operations in high-dimensional vector spaces. Master the geometric transformation first; the algebraic syntax naturally follows.
              </p>
            </div>

            <div className="space-y-2.5 border-l-2 border-amber-600 pl-5">
              <div className="font-mono text-xs font-bold text-amber-700">
                III • OPEN SOVEREIGNTY
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Zero Paywalls, Zero Vendor Capture
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Deep mathematical knowledge belongs to humanity. We do not gate fundamental principles behind subscriptions, proprietary courseware, or corporate vendor certifications.
              </p>
            </div>

            <div className="space-y-2.5 border-l-2 border-emerald-600 pl-5">
              <div className="font-mono text-xs font-bold text-emerald-700">
                IV • CLIENT-SIDE EXECUTABLE
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">
                Interactive Sandboxes in Your Browser
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Knowledge must be testable. We leverage WebAssembly, Pyodide, and WebGL to let readers execute Python models and inspect loss surfaces client-side with zero server latency.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION E: FOUNDER & RESEARCH PROFILE
           ========================================================================= */}
        <section className="border-b border-slate-200/80 pb-16 space-y-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#0F172A] text-2xl font-black text-white shadow-md">
                AS
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">Abdullah Shahbaz</h3>
                  <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#0F766E]">
                    Founder &amp; Researcher
                  </span>
                </div>
                <div className="font-mono text-xs text-[#0F766E]">
                  Physics • Applied Mathematics • AI Systems Engineering
                </div>
                <p className="text-sm text-slate-600 max-w-xl leading-relaxed pt-1">
                  Building Theory of Intelligence publicly as an open, first-principles educational initiative. Obsessed with continuous mathematics, GPU memory bandwidth, and making complex physical systems beautifully intuitive.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] px-4 py-2.5 text-xs font-bold text-white transition-all shadow-xs cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Email Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Direct Email</span>
                  </>
                )}
              </button>

              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-2xs"
              >
                <span>GitHub</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>

              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-2xs"
              >
                <span>X (Twitter)</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION F: EXPLORE THE PLATFORM (4 CORE DESTINATIONS)
           ========================================================================= */}
        <section className="border-b border-slate-200/80 pb-16 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                Platform Directory
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
                Explore the Platform
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              4 Core Destinations
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link
              href="/ai-lab"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:shadow-md hover:border-[#00D2B4] transition-all"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 border border-teal-200 text-[#0F766E]">
                  <Layers className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-[#0F766E] transition-colors">
                  33+ Interactive Labs
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  WebGL 3D loss landscapes, attention weight visualizers, and tensor transformations.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1 text-xs font-bold text-[#0F766E] pt-2 border-t border-slate-100">
                <span>Launch Labs</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>

            <Link
              href="/papers"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:shadow-md hover:border-[#8B5CF6] transition-all"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-indigo-600 transition-colors">
                  Papers &amp; Canon Vault
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Landmark research papers, canon computer science textbooks, and board curriculum.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1 text-xs font-bold text-indigo-600 pt-2 border-t border-slate-100">
                <span>Browse Vault</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>

            <Link
              href="/ai-ml"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:shadow-md hover:border-[#FBB05B] transition-all"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-600">
                  <Compass className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-amber-600 transition-colors">
                  Complete Curriculum
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Over 350+ structured lessons across Python, Math for AI, Deep Learning, and MLOps.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1 text-xs font-bold text-amber-600 pt-2 border-t border-slate-100">
                <span>Start Learning</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>

            <Link
              href="/blog"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:shadow-md hover:border-[#52C69D] transition-all"
            >
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                  <Terminal className="h-5 w-5" />
                </div>
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-emerald-600 transition-colors">
                  First-Principles Blog
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  In-depth mathematical research essays with KaTeX derivations and Python code.
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1 text-xs font-bold text-emerald-600 pt-2 border-t border-slate-100">
                <span>Read Essays</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </Link>
          </div>
        </section>

        {/* =========================================================================
            SECTION G: WEEKLY FIRST PRINCIPLES NEWSLETTER
           ========================================================================= */}
        <section className="overflow-hidden rounded-3xl bg-[#0F172A] p-8 text-white shadow-xl sm:p-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-xl">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#00D2B4]">
                Weekly First Principles
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Stay ahead of modern AI and continuous math breakthroughs.
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Curated mathematical derivations, interactive lab releases, and research breakdowns. No spam, ever.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                placeholder="Enter your email address..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 shadow-inner focus:border-[#00D2B4] focus:outline-none focus:ring-1 focus:ring-[#00D2B4]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#00D2B4] px-5 py-3 text-xs font-bold text-[#0F172A] hover:bg-[#00BF9A] transition-all shadow-xs cursor-pointer whitespace-nowrap"
              >
                Join Free
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
