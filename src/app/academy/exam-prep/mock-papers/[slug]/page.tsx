import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { getReviewableMockPaper, listReviewableMockPapers, MOCK_PAPERS_PATH } from "@/lib/mock-papers/catalog";
import AuthoredMockSession from "./AuthoredMockSession";

export const dynamicParams = false;
export function generateStaticParams() {
  return listReviewableMockPapers().map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const record = getReviewableMockPaper(slug);
  if (!record || record.paper.publicationStatus === "draft") return { title: record?.paper.title ?? "Mock paper not found", robots: { index: false, follow: false } };
  const subject = record.paper.subject === "math" ? "Mathematics" : record.paper.subject === "computer" ? "Computer Science" : record.paper.subject === "physics" ? "Physics" : record.paper.subject;
  const grade = record.paper.grade.replace("th", "");
  const label = `Class ${grade} ${subject}`;
  return buildPageMetadata({
    title: `${label} Punjab Board Mock Paper ${record.paper.year}${record.paper.title.match(/Mock(?: Paper)?\s+(\d+)/i)?.[1] ? " · " + record.paper.title.match(/Mock(?: Paper)?\s+(\d+)/i)?.[1] : ""}`,
    description: `${label} original ${record.paper.year} practice mock: ${record.paper.totalMarks} marks, ${record.paper.timeMinutes} min. Printable PDF, timed test and worked key. Not official.`,
    path: MOCK_PAPERS_PATH + "/" + slug,
  });
}
export default async function AuthoredMockPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const record = getReviewableMockPaper(slug);
  if (!record) notFound();
  const { paper, paperPdfHref, keyPdfHref } = record;
  // Intentionally pass only the validated question projection, never the marking-key JSON.
  return <main className="min-h-screen bg-[#f7f9fb] px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:px-6">
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href={MOCK_PAPERS_PATH} className="text-sm font-semibold text-teal-700 dark:text-teal-300">← All original mock papers</Link>
      {paper.publicationStatus === "draft" && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Private draft preview · not published</p>}
      <AuthoredMockSession paper={paper} paperPdfHref={paperPdfHref} keyPdfHref={keyPdfHref} />
    </div>
  </main>;
}
