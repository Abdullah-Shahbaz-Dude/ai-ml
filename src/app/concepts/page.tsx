import type { Metadata } from "next";
import Link from "next/link";
import { getSubjectConcepts } from "@/lib/content/concepts";
import { buildPageMetadata } from "@/lib/seo";
import ConceptBookIndexView from "../academy/components/ConceptBookIndexView";

const SUBJECTS = [
  { slug: "math", title: "Mathematics", icon: "calculate", color: "#00D2B4" },
  { slug: "physics", title: "Physics", icon: "bolt", color: "#8B5CF6" },
  { slug: "computer", title: "Computer Science", icon: "terminal", color: "#3B82F6" },
  { slug: "chemistry", title: "Chemistry", icon: "science", color: "#EC4899" },
  { slug: "biology", title: "Biology", icon: "biotech", color: "#10B981" },
  { slug: "ai-ml", title: "AI & Machine Learning", icon: "smart_toy", color: "#F59E0B" },
];

type Props = {
  searchParams: Promise<{ subject?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { subject } = await searchParams;
  const active = SUBJECTS.find((s) => s.slug === subject);
  if (active) {
    return buildPageMetadata({
      title: `${active.title} Concept Library & A–Z Index`,
      description: `Alphabetical first-principles reference of ${active.title} concepts, theorems, formulas, and chapter cross-links on Theory of Intelligence.`,
      path: `/concepts?subject=${active.slug}`,
      canonicalPath: "/concepts",
      keywords: [active.title, "Concept Library", "STEM Definitions", "Theorems"],
    });
  }
  return buildPageMetadata({
    title: "STEM & AI Concept Library & A–Z Book Index",
    description:
      "An alphabetical, first-principles index of definitions, theorems, formulas, and building blocks across Mathematics, Physics, Computer Science, and AI.",
    path: "/concepts",
    keywords: [
      "Concept Library",
      "STEM Definitions",
      "Mathematics Glossary",
      "Physics Concepts",
      "AI Concepts",
    ],
  });
}

export default async function GlobalConceptsPage({ searchParams }: Props) {
  const { subject = "math" } = await searchParams;
  const activeSubject = SUBJECTS.find((s) => s.slug === subject) || SUBJECTS[0];

  const concepts = await getSubjectConcepts(activeSubject.slug);

  return (
    <div className="min-h-screen bg-[#f7f9fb] dark:bg-[#000000] text-[#0F172A] dark:text-slate-100">
      {/* Hero */}
      <section className="relative border-b border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#070B14] px-4 sm:px-6 lg:px-8 pt-12 pb-14">
        <div className="mx-auto max-w-7xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00D2B4]/10 text-[#009688] dark:text-[#00D2B4]">
            <span className="material-symbols-outlined text-sm">menu_book</span>
            <span>FIRST PRINCIPLES • KNOWLEDGE BASE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-[#0F172A] dark:text-white">
            Concept Library & Book Index
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-3xl">
            An alphabetical, first-principles index of definitions, theorems, and building blocks across STEM.
            Explore why concepts work, their analogies to higher math and computing, and direct links to syllabus chapters.
          </p>

          {/* Subject Switcher Bar */}
          <div className="pt-4 flex flex-wrap items-center gap-2">
            {SUBJECTS.map((s) => {
              const isActive = s.slug === activeSubject.slug;
              return (
                <Link
                  key={s.slug}
                  href={`/concepts?subject=${s.slug}`}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? "bg-[#0F172A] text-white dark:bg-[#1A1A1A] dark:text-white dark:border dark:border-[#00D2B4]/50 dark:shadow-[0_0_15px_rgba(0,210,180,0.15)] shadow-xs"
                      : "bg-slate-100 dark:bg-neutral-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-neutral-800"
                  }`}
                >
                  <span className="material-symbols-outlined text-base" style={{ color: s.color }}>
                    {s.icon}
                  </span>
                  <span>{s.title}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <ConceptBookIndexView
          subjectTitle={activeSubject.title}
          subjectSlug={activeSubject.slug}
          concepts={concepts}
          baseHref={`/concepts?subject=${activeSubject.slug}`}
        />
      </main>
    </div>
  );
}
