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
  return buildPageMetadata({
    title: record.paper.title,
    description: "Original Punjab Board-format practice paper with a printable question PDF, independent worked marking key and timed online practice. Not an official board paper.",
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
