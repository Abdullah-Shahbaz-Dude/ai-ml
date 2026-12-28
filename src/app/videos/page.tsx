import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "STEM & AI Video Explanations",
  description:
    "Focused, intuition-first visual explanations pairing linear algebra, derivations, and AI concepts with interactive labs.",
  path: "/videos",
  keywords: ["AI Videos", "Eigenvectors Video", "Visual Math"],
});

const videos = [
  {
    slug: "eigenvectors-intuition",
    title: "Eigenvectors: intuition-first",
    description: "Why eigenvectors are the ‘unmixed’ axes of a transformation.",
  },
];

export default function VideosIndexPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Videos
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Short, focused explanations paired with posts and projects.
        </p>
      </header>

      <div className="grid gap-4">
        {videos.map((v) => (
          <Link
            key={v.slug}
            href={`/videos/${v.slug}`}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm shadow-slate-200/60 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-slate-100"
          >
            <h2 className="text-sm font-semibold text-slate-900">{v.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{v.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

