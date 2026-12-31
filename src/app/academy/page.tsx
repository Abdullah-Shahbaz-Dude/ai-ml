import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import AcademyHubClient from "./components/AcademyHubClient";
import { getPublished2027MockLink } from "@/lib/mock-papers/catalog";

export const metadata: Metadata = buildPageMetadata({
  title: "STEM Academy & Board Exam Prep (Class 9th–12th)",
  description:
    "Class 9–12 Physics, Mathematics and Computer Science notes, solved exercises, independent Punjab Board mock papers and board exam preparation.",
  path: "/academy",
  keywords: [
    "STEM Academy",
    "Class 9 Physics Notes",
    "Class 11 Physics Numericals",
    "FBISE Solved Exercises",
    "Punjab Textbook Board",
    "Class 10 Mathematics",
    "Board Exam Prep",
    "Matric and FSc",
  ],
});

const CRAWLER_GRADES = [
  {
    grade: "9th",
    name: "Class 9th (Matric Part I)",
    subjects: [
      { name: "Physics", path: "/academy/9th/physics" },
      { name: "Mathematics", path: "/academy/9th/math" },
      { name: "Computer Science", path: "/academy/9th/computer" },
    ],
  },
  {
    grade: "10th",
    name: "Class 10th (Matric Part II)",
    subjects: [
      { name: "Physics", path: "/academy/10th/physics" },
      { name: "Mathematics", path: "/academy/10th/math" },
      { name: "Computer Science", path: "/academy/10th/computer" },
    ],
  },
  {
    grade: "11th",
    name: "Class 11th (FSc Part I)",
    subjects: [
      { name: "Physics", path: "/academy/11th/physics" },
      { name: "Mathematics", path: "/academy/11th/math" },
      { name: "Computer Science", path: "/academy/11th/computer" },
      { name: "Chemistry", path: "/academy/11th/chemistry" },
      { name: "Biology", path: "/academy/11th/biology" },
    ],
  },
  {
    grade: "12th",
    name: "Class 12th (FSc Part II)",
    subjects: [
      { name: "Physics", path: "/academy/12th/physics" },
      { name: "Mathematics", path: "/academy/12th/math" },
      { name: "Computer Science", path: "/academy/12th/computer" },
    ],
  },
  {
    grade: "o-level",
    name: "Cambridge O-Level / IGCSE",
    subjects: [
      { name: "Mathematics (4024 / 0580)", path: "/academy/o-level/math" },
      { name: "Physics (5054 / 0625)", path: "/academy/o-level/physics" },
      { name: "Computer Science (2210 / 0478)", path: "/academy/o-level/computer" },
      { name: "Chemistry (5070 / 0620)", path: "/academy/o-level/chemistry" },
    ],
  },
  {
    grade: "a-level",
    name: "Cambridge International AS & A-Level",
    subjects: [
      { name: "Mathematics (9709)", path: "/academy/a-level/math" },
      { name: "Further Mathematics (9231)", path: "/academy/a-level/further-math" },
      { name: "Physics (9702)", path: "/academy/a-level/physics" },
      { name: "Computer Science (9618)", path: "/academy/a-level/computer" },
    ],
  },
];

export default function AcademyHomePage() {
  const mockPaperLink = getPublished2027MockLink();
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 py-12">
          <header className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              STEM Academy & Board Exam Preparation
            </h1>
            <p className="mt-3">
              <Link href="/derivations" className="text-sm text-teal-600 hover:underline">
                Interactive Derivation & Proof Builder →
              </Link>
            </p>
            <p className="text-slate-600 mt-2">
              National Curriculum, FBISE Federal Board & Punjab Boards Solved Syllabi
            </p>
            {mockPaperLink && <Link href={mockPaperLink.href} prefetch={false} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-colors hover:border-[#00D2B4] hover:bg-slate-50 dark:border-neutral-700 dark:bg-[#121212] dark:text-white dark:hover:border-[#00D2B4] dark:hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-[#00D2B4]">2027 Punjab Board Mock Papers · PDF + timed <span aria-hidden="true" className="text-[#00D2B4] font-mono">→</span></Link>}
          </header>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CRAWLER_GRADES.map((g) => (
              <div key={g.grade} className="p-6 rounded-2xl border border-slate-200 bg-white">
                <h2 className="font-bold text-lg text-slate-900 mb-3">{g.name}</h2>
                <ul className="space-y-2">
                  {g.subjects.map((s) => (
                    <li key={s.path}>
                      <Link href={s.path} className="text-sm text-teal-600 hover:underline">
                        {s.name} Curriculum & Notes →
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="p-6 rounded-2xl border border-slate-200 bg-white">
              <h2 className="font-bold text-lg text-slate-900 mb-3">Board Practicals & Viva</h2>
              <ul className="space-y-2">
                <li>
                  <Link href="/practicals" className="text-sm text-teal-600 hover:underline">
                    AI Board Practical & Viva Examiner →
                  </Link>
                </li>
                <li>
                  <Link href="/academy/exam-prep" className="text-sm text-teal-600 hover:underline">
                    Board Exam Prep & MCQs →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      }
    >
      <>
        <AcademyHubClient mockPaperLink={mockPaperLink} />
        <div className="mx-auto mb-12 w-full max-w-7xl px-4">
          <Link
            href="/parent-report"
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">For families</p>
              <p className="mt-1 text-lg font-black text-slate-900">Parent weekly progress report</p>
              <p className="mt-1 text-sm text-slate-600">
                Preview this week&apos;s study card, then share a private read-only link with parents on Pro.
              </p>
            </div>
            <span className="mt-3 text-sm font-bold text-[#0F766E] sm:mt-0">Open report →</span>
          </Link>
        </div>
      </>
    </Suspense>
  );
}
