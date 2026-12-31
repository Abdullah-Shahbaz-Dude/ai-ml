"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type SubjectInfo = {
  slug: string;
  title: string;
  description: string;
  icon: string;
  available: boolean;
  topicCount?: string;
  chaptersCount?: string;
};

const GRADE_METADATA: Record<
  string,
  {
    gradeName: string;
    subheading: string;
    description: string;
    badge: string;
    subjects: SubjectInfo[];
  }
> = {
  "9th": {
    gradeName: "Class 9th (Matriculation Part I)",
    subheading: "Foundational Secondary STEM & National Curriculum",
    description:
      "Core secondary sciences covering physical measurements, kinematics, dynamics, algebraic factorization, matrices, and computer architecture.",
    badge: "MATRIC PART I • FBISE & PUNJAB BOARDS",
    subjects: [
      {
        slug: "physics",
        title: "Physics",
        description: "Physical quantities, kinematics, dynamics, gravitation, and properties of matter.",
        icon: "science",
        available: true,
        chaptersCount: "9 Chapters",
        topicCount: "35+ Lessons",
      },
      {
        slug: "math",
        title: "Mathematics",
        description: "Matrices & determinants, real & complex numbers, logarithms, algebraic formulas, and factorizations.",
        icon: "calculate",
        available: true,
        chaptersCount: "17 Chapters",
        topicCount: "60+ Exercises",
      },
      {
        slug: "computer",
        title: "Computer Science",
        description: "Fundamentals of computers, memory & storage, binary data representation, and computer networks.",
        icon: "computer",
        available: true,
        chaptersCount: "5 Chapters",
        topicCount: "25+ Lessons",
      },
      {
        slug: "chemistry",
        title: "Chemistry",
        description: "Fundamentals of chemistry, atomic structure, periodic table, chemical bonding, and solutions.",
        icon: "experiment",
        available: true,
        chaptersCount: "8 Chapters",
        topicCount: "Book Notes",
      },
      {
        slug: "biology",
        title: "Biology",
        description: "Introduction to biology, cellular biology, biodiversity, enzymes, and bioenergetics.",
        icon: "biotech",
        available: true,
        chaptersCount: "9 Chapters",
        topicCount: "Book Notes",
      },
    ],
  },
  "10th": {
    gradeName: "Class 10th (Matriculation Part II)",
    subheading: "Advanced Secondary Sciences & Board Examination Prep",
    description:
      "Complete your secondary school certificate. Master wave acoustics, geometrical optics, electrostatics, coordinate geometry, and trigonometry.",
    badge: "MATRIC PART II • FBISE & PUNJAB BOARDS",
    subjects: [
      {
        slug: "physics",
        title: "Physics",
        description: "Simple harmonic motion, sound waves, geometrical optics, electrostatics, electromagnetism, and atomic physics.",
        icon: "science",
        available: true,
        chaptersCount: "9 Chapters",
        topicCount: "38+ Lessons",
      },
      {
        slug: "math",
        title: "Mathematics",
        description: "Quadratic equations, theory of quadratic equations, variations, sets & functions, and trigonometry.",
        icon: "calculate",
        available: true,
        chaptersCount: "13 Chapters",
        topicCount: "50+ Exercises",
      },
      {
        slug: "computer",
        title: "Computer Science",
        description: "Problem solving, introduction to programming in C, control structures, and HTML web fundamentals.",
        icon: "computer",
        available: true,
        chaptersCount: "5 Chapters",
        topicCount: "28+ Lessons",
      },
      {
        slug: "chemistry",
        title: "Chemistry",
        description: "Chemical equilibrium, acids, bases & salts, organic chemistry, hydrocarbons, and environmental chemistry.",
        icon: "experiment",
        available: true,
        chaptersCount: "8 Chapters",
        topicCount: "Book Notes",
      },
      {
        slug: "biology",
        title: "Biology",
        description: "Gaseous exchange, homeostasis, coordination & control, reproduction, and biotechnology.",
        icon: "biotech",
        available: true,
        chaptersCount: "9 Chapters",
        topicCount: "Book Notes",
      },
    ],
  },
  "11th": {
    gradeName: "Class 11th (Intermediate / FSc Part I)",
    subheading: "Higher Secondary Pre-Engineering & ICS Foundations",
    description:
      "The rigorous gateway to engineering and artificial intelligence. Vector mechanics, rotational dynamics, matrices, and software engineering models.",
    badge: "FSC / ICS PART I • FBISE & PUNJAB BOARDS",
    subjects: [
      {
        slug: "physics",
        title: "Physics",
        description: "Measurements, vectors & equilibrium, motion & force, work & energy, circular motion, fluid dynamics, and thermodynamics.",
        icon: "science",
        available: true,
        chaptersCount: "11 Chapters",
        topicCount: "75+ Lessons & Exercises",
      },
      {
        slug: "math",
        title: "Mathematics",
        description: "Number systems, sets & functions, matrices & determinants, quadratic equations, partial fractions, and trigonometry.",
        icon: "calculate",
        available: true,
        chaptersCount: "14 Chapters",
        topicCount: "85+ Solved Exercises",
      },
      {
        slug: "computer",
        title: "Computer Science",
        description: "Overview of software development, SDLC models, algorithm analysis, computer networks, and emerging technologies.",
        icon: "computer",
        available: true,
        chaptersCount: "6 Chapters",
        topicCount: "40+ Detailed Units",
      },
      {
        slug: "chemistry",
        title: "Chemistry",
        description: "Stoichiometry, atomic structure, chemical bonding, reaction kinetics, and electrochemistry.",
        icon: "experiment",
        available: true,
        chaptersCount: "16 Chapters",
        topicCount: "Book Notes",
      },
    ],
  },
  "12th": {
    gradeName: "Class 12th (Intermediate / FSc Part II)",
    subheading: "Senior Higher Secondary & Engineering Entry Preparation",
    description:
      "Advanced calculus, analytical geometry, electrostatics, electromagnetism, modern physics, relational databases, and structured C/C++ programming.",
    badge: "FSC / ICS PART II • FBISE & PUNJAB BOARDS",
    subjects: [
      {
        slug: "physics",
        title: "Physics",
        description: "Electrostatics, current electricity, electromagnetism, electromagnetic induction, alternating current, electronics, and nuclear physics.",
        icon: "science",
        available: true,
        chaptersCount: "10 Chapters",
        topicCount: "70+ Lessons & Solved Exercises",
      },
      {
        slug: "math",
        title: "Mathematics",
        description: "Functions & limits, differentiation rules, integration calculus, introduction to analytic geometry, and linear programming.",
        icon: "calculate",
        available: true,
        chaptersCount: "7 Chapters",
        topicCount: "90+ Solved Exercises",
      },
      {
        slug: "computer",
        title: "Computer Science",
        description: "Database basics, relational normalization, Microsoft Access, structured programming in C, loops, and pointers.",
        icon: "computer",
        available: true,
        chaptersCount: "14 Chapters",
        topicCount: "55+ Lessons",
      },
      {
        slug: "chemistry",
        title: "Chemistry",
        description: "Periodic classification, s & p block elements, transition elements, organic chemistry, alkyl halides, and biochemistry.",
        icon: "experiment",
        available: true,
        chaptersCount: "16 Chapters",
        topicCount: "Book Notes",
      },
    ],
  },
  "o-level": {
    gradeName: "Cambridge O-Level & IGCSE",
    subheading: "International Secondary STEM Education (Ages 14–16)",
    description:
      "Our own course aligned to the Cambridge O Level & IGCSE syllabuses. Original exam-style questions with worked mark guides, and interactive coordinate geometry & transformation simulations. Cambridge, O Level and A Level are trademarks of Cambridge University Press & Assessment; Theory of Intelligence is not affiliated.",
    badge: "CAMBRIDGE O-LEVEL • 4024 / 0580 / 5054 / 2210",
    subjects: [
      {
        slug: "math",
        title: "Mathematics D",
        description: "Numbers, algebraic manipulation, functions, quadratic graphs, matrices, transformations, and vectors. Syllabus 4024 & IGCSE 0580.",
        icon: "calculate",
        available: true,
        chaptersCount: "10 Topics",
        topicCount: "Topical Past Papers",
      },
      {
        slug: "physics",
        title: "Physics",
        description: "Kinematics, dynamics, thermal physics, waves, light, electricity, and nuclear physics. Syllabus 5054 & IGCSE 0625.",
        icon: "science",
        available: true,
        chaptersCount: "6 Topics",
        topicCount: "P1 & P2 Classified",
      },
      {
        slug: "computer",
        title: "Computer Science",
        description: "Data representation, hardware, algorithms, flowchart logic, and Python pseudocode. Syllabus 2210 & IGCSE 0478.",
        icon: "computer",
        available: true,
        chaptersCount: "8 Topics",
        topicCount: "Paper 1 & Paper 2",
      },
      {
        slug: "chemistry",
        title: "Chemistry",
        description: "Particulate nature of matter, stoichiometry, acids & bases, electrochemistry, and organic chemistry. Syllabus 5070 & 0620.",
        icon: "experiment",
        available: true,
        chaptersCount: "11 Topics",
        topicCount: "Topical Banks",
      },
    ],
  },
  "a-level": {
    gradeName: "Cambridge International AS & A-Level",
    subheading: "Advanced Secondary Specialization & University Gateway (Ages 16–19)",
    description:
      "Our own course aligned to Cambridge 9709 Mathematics, 9702 Physics, and 9618 Computer Science, organised by paper component (P1, P3, M1, S1), with original exam-style questions, worked mark guides, and interactive labs. Cambridge, O Level and A Level are trademarks of Cambridge University Press & Assessment; Theory of Intelligence is not affiliated.",
    badge: "CAMBRIDGE A-LEVEL • 9709 / 9702 / 9618 / 9231",
    subjects: [
      {
        slug: "math",
        title: "Mathematics (9709)",
        description: "Pure Mathematics 1 (P1) with lessons, original exam-style questions and worked solutions. Pure Mathematics 3 (P3), Mechanics (M1), and Probability & Statistics 1 (S1) coming next.",
        icon: "calculate",
        available: true,
        chaptersCount: "8 Chapters (P1)",
        topicCount: "P1 live • P3 / M1 / S1 coming",
      },
      {
        slug: "further-math",
        title: "Further Mathematics (9231)",
        description: "Further Pure Mathematics, matrices & linear transformations, differential equations, and vectors in 3D space.",
        icon: "functions",
        available: false,
        chaptersCount: "4 Components",
        topicCount: "FP1 & FP2 Classified",
      },
      {
        slug: "physics",
        title: "Physics (9702)",
        description: "Physical quantities, kinematics, dynamics, waves, superposition, electric & magnetic fields, nuclear physics, and quantum phenomena.",
        icon: "science",
        available: true,
        chaptersCount: "25 Topics",
        topicCount: "AS & A2 Past Papers",
      },
      {
        slug: "computer",
        title: "Computer Science (9618)",
        description: "Theory fundamentals, OOP, recursion, abstract data structures (ADTs), software engineering, and assembly language.",
        icon: "computer",
        available: true,
        chaptersCount: "12 Topics",
        topicCount: "Theory & Programming",
      },
    ],
  },
};

type ActiveGradeTab = "9th" | "10th" | "11th" | "12th" | "o-level" | "a-level" | "exam-prep";

export default function AcademyHubClient({ mockPaperLink = null }: { mockPaperLink?: { href: string; label: string } | null }) {
  const searchParams = useSearchParams();
  const initialGradeParam = searchParams.get("grade") as ActiveGradeTab | null;

  const validGrades: ActiveGradeTab[] = ["9th", "10th", "11th", "12th", "o-level", "a-level", "exam-prep"];
  const [activeTab, setActiveTab] = useState<ActiveGradeTab>(
    initialGradeParam && validGrades.includes(initialGradeParam)
      ? initialGradeParam
      : "9th"
  );

  useEffect(() => {
    const p = searchParams.get("grade") as ActiveGradeTab | null;
    if (p && validGrades.includes(p)) {
      setActiveTab(p);
    }
  }, [searchParams]);

  const handleTabChange = (tab: ActiveGradeTab) => {
    setActiveTab(tab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("grade", tab);
      window.history.replaceState(null, "", url.toString());
    } catch {}
  };

  const currentGradeMeta = GRADE_METADATA[activeTab];

  return (
    <div className="w-full bg-[#f7f9fb] dark:bg-[#000000] text-[#0F172A] dark:text-white selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="relative">
        {/* =========================================================================
            1. MONUMENTAL HERO SECTION (EDITORIAL HOMEPAGE ALIGNED)
           ========================================================================= */}
        <section className="relative border-b border-slate-200/60 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#000000] px-6 pt-12 pb-20 sm:pt-20 sm:pb-28">
          <div className="mx-auto max-w-7xl">
            {/* Massive Bold Headlines (3 Lines) */}
            <h1 className="space-y-1 sm:space-y-2 max-w-6xl">
              <span className="block text-5xl sm:text-7xl md:text-8xl xl:text-9xl font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9]">
                Master The{" "}
              </span>
              <span className="block text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.75rem] font-black tracking-tighter text-[#0F172A] dark:text-white uppercase leading-[0.9] flex items-baseline gap-3 sm:gap-4 flex-nowrap whitespace-nowrap">
                <span>Academic</span>{" "}
                <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                  theory.
                </span>{" "}
              </span>
              <span className="block text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl font-black tracking-tighter text-slate-400 dark:text-slate-500 uppercase leading-[0.9]">
                Excel in Boards & STEM.
              </span>
            </h1>

            {/* Asymmetric Subtitle & Action Grid */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-8 sm:pt-10">
              <div className="lg:col-span-7">
                <p className="text-xl sm:text-2xl font-medium text-slate-700 dark:text-slate-300 leading-snug max-w-2xl font-sans">
                  A first-principles curriculum covering Matriculation, Intermediate FSc,
                  and Pakistani Board Exams with step-by-step textbook solutions,
                  SLO-aligned MCQs, and interactive STEM simulations.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-3.5">
                <a
                  href="#grade-subjects"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] dark:bg-white px-7 py-4 text-sm font-bold text-white dark:text-slate-950 transition-all hover:bg-[#1E293B] dark:hover:bg-slate-200 hover:shadow-lg hover:shadow-slate-900/15 active:scale-95 group border-0 cursor-pointer"
                >
                  <span>Select Class ({activeTab.toUpperCase()})</span>
                  <span className="text-[#00D2B4] font-mono text-sm group-hover:translate-x-1 transition-transform">
                    ↓
                  </span>
                </a>
                <Link
                  href="/academy/exam-prep"
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white border border-slate-200/70 dark:border-[#222222] transition-all hover:bg-slate-50 dark:hover:bg-[#1A1A1A] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Board Exam MCQs</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </Link>
                {mockPaperLink && (
                  <Link href={mockPaperLink.href} prefetch={false}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:border-[#00D2B4] hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#121212] dark:text-white dark:hover:border-[#00D2B4] dark:hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-[#00D2B4]">
                    2027 Punjab Board Mock Papers · PDF + timed <span aria-hidden="true" className="text-[#00D2B4] font-mono">→</span>
                  </Link>
                )}
                <Link
                  href="/practicals"
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white border border-slate-200/70 dark:border-[#222222] transition-all hover:bg-slate-50 dark:hover:bg-[#1A1A1A] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Practical & Viva</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </Link>
                <Link
                  href="/test-session"
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white border border-slate-200/70 dark:border-[#222222] transition-all hover:bg-slate-50 dark:hover:bg-[#1A1A1A] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Board Test Session</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </Link>
                <Link
                  href="/mistakes"
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white border border-slate-200/70 dark:border-[#222222] transition-all hover:bg-slate-50 dark:hover:bg-[#1A1A1A] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Mistake Bank</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </Link>
                <Link
                  href="/derivations"
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white border border-slate-200/70 dark:border-[#222222] transition-all hover:bg-slate-50 dark:hover:bg-[#1A1A1A] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Derivation Builder</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </Link>
                <Link
                  href="/paper-grader"
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#121212] px-6 py-3.5 text-sm font-bold text-[#0F172A] dark:text-white border border-slate-200/70 dark:border-[#222222] transition-all hover:bg-slate-50 dark:hover:bg-[#1A1A1A] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span>Paper Grader</span>
                  <span className="text-[#00D2B4] font-mono text-xs">→</span>
                </Link>
                <Link
                  href="/live-classes"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#00D2B4] px-6 py-3.5 text-sm font-extrabold text-[#0F172A] dark:text-slate-950 transition-all hover:bg-[#00c2a6] shadow-sm active:scale-95 cursor-pointer"
                >
                  <span className="h-2 w-2 rounded-full bg-[#0F172A] dark:bg-slate-950 animate-pulse" />
                  <span>Join Class Waitlist</span>
                  <span className="text-[#0F172A] dark:text-slate-950 font-mono text-xs">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. HIGH-TRUST METRICS BAR (CRISP WHITE WITH 4-DISCIPLINE ACCENTS)
           ========================================================================= */}
        <section className="border-b border-slate-200/60 dark:border-[#1F1F1F] bg-white dark:bg-[#070707] py-10 px-6 font-mono shadow-2xs">
          <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="border-l-[3px] border-[#00D2B4] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                4 Grades
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                9th, 10th, 11th & 12th
              </div>
            </div>
            <div className="border-l-[3px] border-[#8B5CF6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                5 Fields
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Physics, Math, CS, Chem, Bio
              </div>
            </div>
            <div className="border-l-[3px] border-[#FBB05B] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                550+ MCQs
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                SLO Board Question Bank
              </div>
            </div>
            <div className="border-l-[3px] border-[#3B82F6] pl-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white font-sans">
                Worked Examples
              </div>
              <div className="text-xs uppercase text-slate-500 dark:text-slate-400 mt-1">
                Available Solutions & Derivations
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. DIRECT GRADE TABS & INLINE SUBJECTS EXPLORER
           ========================================================================= */}
        <section id="grade-subjects" className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
                <span className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">
                  Curriculum Subjects
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#0F172A] dark:text-white tracking-tight">
                Select a Class & Subject to Study
              </h2>
              <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
                Choose your grade below to immediately view all textbook chapters, theory notes,
                solved exercises, and board past papers without leaving this page.
              </p>
            </div>

            {/* Direct Grade Tabs (9th, 10th, 11th, 12th, Board Exam Prep) */}
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-200/50 dark:bg-[#121212] rounded-2xl border border-slate-200/60 dark:border-[#1F1F1F] self-start md:self-auto">
              <button
                type="button"
                onClick={() => handleTabChange("9th")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "9th"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                9th Class
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("10th")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "10th"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                10th Class
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("11th")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "11th"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                11th Class (FSc)
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("12th")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "12th"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                12th Class (FSc)
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("o-level")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "o-level"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                O-Level / IGCSE
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("a-level")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "a-level"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                A-Level (AS & A2)
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("exam-prep")}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === "exam-prep"
                    ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-300/40 dark:hover:bg-[#1A1A1A] dark:border dark:border-transparent"
                }`}
              >
                Board Exam Prep
              </button>
            </div>
          </div>

          {/* TAB CONTENT: GRADE SUBJECTS GRID */}
          {activeTab !== "exam-prep" && currentGradeMeta ? (
            <div>
              {/* Selected Grade Context Header */}
              <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-white dark:bg-[#0D0D0D] border border-slate-200/80 dark:border-[#1F1F1F] shadow-2xs">
                <div>
                  <div className="inline-flex items-center gap-2 mb-2 px-3 py-0.5 rounded-full bg-[#E6FAF7] dark:bg-[#00D2B4]/15 border border-[#B3F2E9] dark:border-[#00D2B4]/30 text-xs font-mono font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00D2B4]" />
                    <span>{currentGradeMeta.badge}</span>
                  </div>
                  <h3 className="text-xl font-black text-[#0F172A] dark:text-white tracking-tight">
                    {currentGradeMeta.gradeName}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    {currentGradeMeta.description}
                  </p>
                </div>

                <Link
                  href="/academy/exam-prep"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-[#161616] hover:bg-[#0F172A] dark:hover:bg-[#222222] text-[#0F172A] dark:text-slate-200 hover:text-white px-5 py-3 text-xs font-bold transition-all shrink-0 dark:border dark:border-[#262626]"
                >
                  <span className="material-symbols-outlined text-base text-[#00D2B4]">fact_check</span>
                  <span>{activeTab} Board MCQs & Schemes</span>
                  <span className="font-mono text-sm text-[#00D2B4]">→</span>
                </Link>
              </div>

              {/* Exact Subject Cards Grid Matching Screenshot */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentGradeMeta.subjects.map((sub) => (
                  <div
                    key={sub.slug}
                    className="group flex flex-col justify-between rounded-3xl border border-slate-200/70 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 dark:hover:border-[#333333] hover:border-slate-300"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-[#161616] text-[#0F172A] dark:text-white group-hover:bg-[#0F172A] dark:group-hover:bg-[#1F1F1F] group-hover:text-[#00D2B4] transition-colors">
                          <span className="material-symbols-outlined text-2xl">
                            {sub.icon}
                          </span>
                        </div>
                        {sub.chaptersCount ? (
                          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#161616] px-3 py-1 rounded-full">
                            {sub.chaptersCount}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="text-xl font-black text-[#0F172A] dark:text-white tracking-tight group-hover:text-[#00D2B4] transition-colors">
                        {sub.title}
                      </h3>
                      {sub.topicCount ? (
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A890] dark:text-[#00D2B4] mt-0.5">
                          {sub.topicCount}
                        </div>
                      ) : null}

                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {sub.description}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#1A1A1A] space-y-2">
                      <Link
                        href={`/academy/${activeTab}/${sub.slug}`}
                        className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                      >
                        <span>Open Subject Dashboard</span>
                        <span className="font-mono text-sm text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </Link>

                      <div className="flex items-center gap-1.5 pt-1">
                        <Link
                          href={`/academy/${activeTab}/${sub.slug}?view=theory`}
                          className="flex-1 text-center py-1.5 rounded-lg bg-slate-100 dark:bg-[#141414] dark:border dark:border-[#202020] text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1E1E1E] dark:hover:text-white transition-colors"
                        >
                          Theory
                        </Link>
                        <Link
                          href={`/academy/${activeTab}/${sub.slug}?view=exercise`}
                          className="flex-1 text-center py-1.5 rounded-lg bg-slate-100 dark:bg-[#141414] dark:border dark:border-[#202020] text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1E1E1E] dark:hover:text-white transition-colors"
                        >
                          Exercises
                        </Link>
                        <Link
                          href={`/academy/${activeTab}/${sub.slug}?view=lectures`}
                          className="flex-1 text-center py-1.5 rounded-lg bg-slate-100 dark:bg-[#141414] dark:border dark:border-[#202020] text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1E1E1E] dark:hover:text-white transition-colors"
                        >
                          Videos
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Board Exam Prep Content Card */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-[#E6FAF7] dark:bg-[#00D2B4]/15 border border-[#B3F2E9] dark:border-[#00D2B4]/30 text-xs font-mono font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <span>FBISE ISLAMABAD</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Federal Board Pairing Schemes
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Paper pattern references, question distributions and marking practice for Classes 9–12. Check the current board notice.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/academy/exam-prep"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>View FBISE Schemes</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                    <span>PUNJAB BOARDS</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Punjab Boards Pairing Schemes
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    BISE Lahore, Rawalpindi, Faisalabad, Gujranwala, and Multan pairing schemes and model papers.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/academy/exam-prep"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>View Punjab Schemes</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                    <span>550+ MCQS</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Interactive Board MCQ Bank
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Practice chapter-by-chapter past paper MCQs with real-time scoring and instant SLO rationales.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/academy/exam-prep"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>Launch MCQ Practice</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-xs font-mono font-bold text-rose-700 dark:text-rose-400">
                    <span>PRACTICAL & VIVA</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    AI Board Practical Examiner
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Apparatus checklists, observation tables, viva traps, STEM labs, and a strict 5-minute mock viva scored out of 30.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/practicals"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>Open Practical Catalog</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-0.5 rounded-full bg-[#E6FAF7] dark:bg-[#00D2B4]/15 border border-[#B3F2E9] dark:border-[#00D2B4]/30 text-xs font-mono font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <span>FREE RADAR + PRO MOCK</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Board Test Session
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Past-paper frequency badges for academy chapters, with a Pro full-length BISE mock paper, timed marking, and printable PDF.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/test-session"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>Open Test Session</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-xs font-mono font-bold text-rose-700 dark:text-rose-400">
                    <span>WEAK TOPICS</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Personal Mistake Bank
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Auto-capture wrong MCQs, tag why marks were lost, and repair weak chapters with a 10-minute spaced-repetition drill.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/mistakes"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>Open Mistake Bank</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-0.5 rounded-full bg-[#E6FAF7] dark:bg-[#00D2B4]/15 border border-[#B3F2E9] dark:border-[#00D2B4]/30 text-xs font-mono font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <span>STEP MARKING</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Derivation & Proof Builder
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    High-yield Physics and Mathematics long questions with guided blanks, live BISE marks, and exam-recall write-ups.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/derivations"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>Open Derivation Builder</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] p-7 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 mb-3 px-3 py-0.5 rounded-full bg-[#E6FAF7] dark:bg-[#00D2B4]/15 border border-[#B3F2E9] dark:border-[#00D2B4]/30 text-xs font-mono font-bold text-[#00A890] dark:text-[#00D2B4]">
                    <span>HANDWRITTEN SHEETS</span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] dark:text-white">
                    Paper Presentation Grader
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                    Snap a handwritten answer and get a strict BISE presentation mark, deduction checklist, and Topper Format rewrite.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-[#1A1A1A]">
                  <Link
                    href="/paper-grader"
                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] dark:bg-[#181818] dark:border dark:border-[#262626] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-[#222222]"
                  >
                    <span>Open Paper Grader</span>
                    <span className="font-mono text-[#00D2B4]">→</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* =========================================================================
            3B. LIVE MENTORSHIP & 1-ON-1 ONLINE CLASSES PROMOTIONAL BANNER
           ========================================================================= */}
        <section className="mx-auto max-w-7xl px-6 pb-16">
          <div className="relative overflow-hidden rounded-3xl border border-[#00D2B4]/40 dark:border-[#00D2B4]/30 bg-gradient-to-br from-white via-[#f0fdfa] to-white dark:bg-[#060a0a] dark:bg-gradient-to-br dark:from-[#081212] dark:via-[#060a0a] dark:to-[#030505] p-8 sm:p-12 shadow-sm dark:shadow-[0_0_50px_rgba(0,210,180,0.08)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            {/* Subtle atmospheric glow in dark mode */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#00D2B4]/10 blur-3xl" />
            <div className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-[#00D2B4]/5 blur-3xl" />

            <div className="relative z-1 space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00D2B4]/10 border border-[#00D2B4]/30 text-[#0F766E] dark:text-[#00D2B4] text-xs font-mono font-bold uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
                <span>Live 1-on-1 Mentorship &amp; Board Exam Coaching</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
                Stuck on a Derivation or Preparing for Board Exams?
              </h3>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Live online classes with Abdullah Shahbaz are opening soon with a limited first batch. Join the waitlist to get first access to Physics, Mathematics, and Computer Science taught from first principles, with real-time derivations, digital whiteboards, and past-paper strategies.
              </p>
            </div>
            <div className="relative z-1 flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/live-classes"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white dark:bg-[#00D2B4] dark:hover:bg-[#00baa0] dark:text-slate-950 px-6 py-3.5 text-xs font-bold uppercase tracking-wider transition-all shadow-md dark:shadow-lg dark:shadow-[#00D2B4]/25 active:scale-95 group"
              >
                <span>Join the Waitlist</span>
                <span className="text-[#00D2B4] dark:text-slate-950 group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. PEDAGOGICAL BRIDGE CALLOUT: HIGH SCHOOL STEM TO AI
           ========================================================================= */}
        <section className="border-t border-slate-200/60 bg-[#0F172A] text-white px-6 py-20 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#00D2B4_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="relative mx-auto max-w-7xl flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-mono font-semibold text-[#00D2B4]">
                <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
                <span>PEDAGOGICAL BRIDGE • FROM ACADEMICS TO ARTIFICIAL INTELLIGENCE</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Connect High School Science Directly to Modern AI.
              </h2>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed font-sans">
                Why study vectors? Because embeddings are high-dimensional vectors.
                Why study derivatives? Because backpropagation is the multivariate chain rule.
                Why study optics? Because self-attention calculates wave interference in semantic space.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
              <Link
                href="/ai-lab"
                className="inline-flex items-center gap-3 rounded-xl bg-[#00D2B4] px-8 py-4 text-sm font-bold text-[#0F172A] transition-all hover:bg-[#00ebd0] hover:shadow-lg hover:shadow-[#00D2B4]/20 active:scale-95"
              >
                <span className="material-symbols-outlined text-lg">science</span>
                <span>Open 33+ Interactive Labs</span>
                <span className="font-mono">→</span>
              </Link>
              <Link
                href="/ai-ml"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-6 py-4 text-sm font-bold text-white transition-all hover:bg-slate-700 active:scale-95 border border-slate-700"
              >
                <span>View Full AI/ML Curriculum</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
