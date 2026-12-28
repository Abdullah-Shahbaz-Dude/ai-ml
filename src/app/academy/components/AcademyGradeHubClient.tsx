"use client";

import Link from "next/link";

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
      "Core secondary sciences covering physical measurements, motion kinematics, dynamics, algebraic factorization, matrices, and computer architecture.",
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
      "Complete your secondary school certificate. Master wave acoustics, geometrical optics, electrostatics, basic electronics, coordinate geometry, and trigonometry.",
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
      "The rigorous gateway to engineering and artificial intelligence. Vector mechanics, rotational dynamics, work-energy theorems, complex matrices, sequences, and software engineering methodologies.",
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
        description: "Stoichiometry, atomic structure, chemical bonding, gases, liquids, solids, reaction kinetics, and electrochemistry.",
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
      "Advanced calculus, analytical geometry, electrostatics, electromagnetism, modern physics, relational database systems, and structured C/C++ programming.",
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
};

export default function AcademyGradeHubClient({ grade }: { grade: string }) {
  const meta = GRADE_METADATA[grade] ?? {
    gradeName: `Class ${grade}`,
    subheading: "National Curriculum & Board Prep",
    description: "Course theory and solved textbook exercises.",
    badge: `CLASS ${grade.toUpperCase()} • CURRICULUM`,
    subjects: [],
  };

  return (
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24">
      {/* Top Editorial Breadcrumb & Banner */}
      <section className="border-b border-slate-200/60 bg-white px-6 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">
            <Link href="/academy" className="hover:text-[#0F172A] transition-colors">
              Academy
            </Link>
            <span>/</span>
            <span className="text-[#00D2B4]">{grade}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-[#0F172A] tracking-tight uppercase">
            {meta.gradeName}
          </h1>
          <p className="mt-1 text-lg font-medium text-[#00A890] font-sans">
            {meta.subheading}
          </p>
          <p className="mt-4 max-w-3xl text-base text-slate-600 leading-relaxed">
            {meta.description}
          </p>

          {/* Quick Action Dock */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/academy/exam-prep"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B] shadow-xs active:scale-95"
            >
              <span className="material-symbols-outlined text-sm text-[#00D2B4]">fact_check</span>
              <span>{grade} Board MCQs & Pairing Schemes</span>
              <span className="text-[#00D2B4] font-mono">→</span>
            </Link>
            <Link
              href="/test-session"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-bold text-[#0F172A] border border-slate-200 transition-all hover:bg-slate-50 shadow-xs active:scale-95"
            >
              <span>Frequency Radar & Mock Paper</span>
              <span className="text-[#00D2B4] font-mono">→</span>
            </Link>
            <Link
              href="/paper-grader"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-bold text-[#0F172A] border border-slate-200 transition-all hover:bg-slate-50 shadow-xs active:scale-95"
            >
              <span>Handwritten Paper Grader</span>
              <span className="text-[#00D2B4] font-mono">→</span>
            </Link>
            <Link
              href="/ai-lab"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3.5 text-xs font-bold text-slate-700 transition-all hover:bg-slate-200 active:scale-95"
            >
              <span className="material-symbols-outlined text-sm text-[#00D2B4]">science</span>
              <span>Open Visual STEM Simulations</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Subject Cards Grid */}
      <section className="mx-auto max-w-7xl px-6 pt-12 sm:pt-16">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
            <span className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">
              Curriculum Subjects
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
            Select a Subject to Study
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Explore chapter theory notes, video lectures, and textbook solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meta.subjects.map((sub) => (
            <div
              key={sub.slug}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200/70 bg-white p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 hover:border-slate-300"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-[#0F172A] group-hover:bg-[#0F172A] group-hover:text-[#00D2B4] transition-colors">
                    <span className="material-symbols-outlined text-2xl">
                      {sub.icon}
                    </span>
                  </div>
                  {sub.chaptersCount ? (
                    <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                      {sub.chaptersCount}
                    </span>
                  ) : null}
                </div>

                <h3 className="text-xl font-black text-[#0F172A] tracking-tight group-hover:text-[#00D2B4] transition-colors">
                  {sub.title}
                </h3>
                {sub.topicCount ? (
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00A890] mt-0.5">
                    {sub.topicCount}
                  </div>
                ) : null}

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {sub.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
                <Link
                  href={`/academy/${grade}/${sub.slug}`}
                  className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B]"
                >
                  <span>Open Subject Dashboard</span>
                  <span className="font-mono text-sm text-[#00D2B4] group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>

                <div className="flex items-center gap-1.5 pt-1">
                  <Link
                    href={`/academy/${grade}/${sub.slug}?view=theory`}
                    className="flex-1 text-center py-1.5 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Theory
                  </Link>
                  <Link
                    href={`/academy/${grade}/${sub.slug}?view=exercise`}
                    className="flex-1 text-center py-1.5 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Exercises
                  </Link>
                  <Link
                    href={`/academy/${grade}/${sub.slug}?view=lectures`}
                    className="flex-1 text-center py-1.5 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Videos
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
