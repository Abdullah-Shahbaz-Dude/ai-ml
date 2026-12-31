import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { listPublishedMockPapers, listReviewableMockPapers, MOCK_PAPERS_PATH, draftMockPreviewEnabled } from "@/lib/mock-papers/catalog";

export function generateMetadata(): Metadata {
  if (draftMockPreviewEnabled() || !listPublishedMockPapers().length) return { title: "Original board mock papers", robots: { index: false, follow: true } };
  return buildPageMetadata({
    title: "Original Punjab Board Mock Papers 2027",
    description: "2027 Punjab Board practice papers with printable PDFs, worked marking keys and timed online mocks. Original practice, not official papers.",
    path: MOCK_PAPERS_PATH,
  });
}
export default function MockPaperCatalogPage() {
  const papers = listReviewableMockPapers();
  if (!papers.length) notFound();
  const grades = [...new Set(papers.map(p => p.grade))].sort((a,b)=>parseInt(a)-parseInt(b));
  const subjectOrder = ["physics","math","computer"];
  return <main className="min-h-screen bg-[#f7f9fb] px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6">
    <div className="mx-auto max-w-7xl space-y-6">
      <Link href="/academy/exam-prep" prefetch={false} className="text-sm font-semibold text-teal-700 dark:text-teal-300">← Board Exam Prep</Link>
      {draftMockPreviewEnabled() && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Private draft preview · not published</p>}
      <header className="rounded-lg border border-slate-200 bg-white px-5 py-6 text-slate-900 dark:border-slate-800 dark:bg-[#0F172A] dark:text-white sm:px-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-[#00D2B4]">Theory of Intelligence Academy</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Original Punjab Board Mock Papers 2027</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">Practise with independently authored, board-format papers. Download the question sheet, sit a timed mock, then review a separate worked marking key. These are practice papers, not official board papers or predicted questions.</p>
        <p className="mt-3 text-sm font-semibold text-teal-700 dark:text-[#00D2B4]">{papers.length} available papers · Punjab BISE</p>
      </header>
      {grades.map(grade => <section key={grade} aria-label={`Class ${grade.replace("th", "")} mock papers`} className="space-y-3">
        <h2 className="border-b border-slate-200 pb-2 text-xl font-bold dark:border-slate-800">Class {grade.replace("th", "")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {papers.filter(p=>p.grade===grade).sort((a,b)=>subjectOrder.indexOf(a.subject)-subjectOrder.indexOf(b.subject)).map(p => {
          const subject = p.subject === "math" ? "Mathematics" : p.subject === "computer" ? "Computer Science" : p.subject === "physics" ? "Physics" : p.subject;
          const paperLabel = `Class ${p.grade.replace("th", "")} ${subject} mock`;
          return <article key={p.slug} className="flex flex-col rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#171b23]">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">{subject} · {p.year}</p>
            <h3 className="mt-2 text-base font-bold leading-snug">{p.title}</h3>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{p.timeMinutes} minutes · {p.totalMarks} marks</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              <Link href={MOCK_PAPERS_PATH + "/" + p.slug} prefetch={false} aria-label={`Open ${paperLabel}`} className="rounded-md bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Open mock <span aria-hidden="true">→</span><span className="sr-only"> {paperLabel}</span></Link>
              <a href={p.paperPdfHref} download className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-700">Question PDF</a>
            </div>
          </article>})}
        </div>
      </section>)}
    </div>
  </main>;
}
