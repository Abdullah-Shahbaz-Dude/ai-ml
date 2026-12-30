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
  return <main className="min-h-screen bg-[#f7f9fb] px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6">
    <div className="mx-auto max-w-5xl space-y-8">
      <Link href="/academy/exam-prep" className="text-sm font-semibold text-teal-700 dark:text-teal-300">← Board Exam Prep</Link>
      {draftMockPreviewEnabled() && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Private draft preview · not published</p>}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-700 dark:text-teal-300">Theory of Intelligence Academy</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">Original Punjab Board Mock Papers 2027</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Practise with independently authored, board-format papers. Download the question sheet, sit a timed mock, then review a separate worked marking key. These are practice papers, not official board papers or predicted questions.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {papers.map(p => {
          const subject = p.subject === "math" ? "Mathematics" : p.subject === "computer" ? "Computer Science" : p.subject === "physics" ? "Physics" : p.subject;
          const paperLabel = `Class ${p.grade.replace("th", "")} ${subject} mock`;
          return <article key={p.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">Punjab BISE · {p.year} · Class {p.grade}</p>
          <h2 className="mt-2 text-xl font-bold">{p.title}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{p.timeMinutes} minutes · {p.totalMarks} marks</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={MOCK_PAPERS_PATH + "/" + p.slug} aria-label={`Open ${paperLabel}`} className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white">Open mock <span aria-hidden="true">→</span><span className="sr-only"> {paperLabel}</span></Link>
            <a href={p.paperPdfHref} download className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold dark:border-slate-700">Question PDF</a>
          </div>
        </article>})}
      </div>
    </div>
  </main>;
}
