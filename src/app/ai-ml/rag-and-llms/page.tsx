import type { Metadata } from "next";
import Link from "next/link";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";

export const metadata: Metadata = {
  title: "RAG & LLMs (Updating)",
  robots: { index: false, follow: true },
};

export default function RagAndLlmsPage() {
  const topics = getAiMlSectionTopics("rag-and-llms");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / RAG &amp; LLMs
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          RAG &amp; LLMs
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Embeddings, retrieval, reranking, context windows, and how to build
          reliable LLM systems.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {topics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/ai-ml/rag-and-llms/${topic.slug}`}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
          >
            <h2 className="mb-1 text-sm font-semibold text-slate-900">
              {topic.frontmatter.title}
            </h2>
            <p className="text-xs text-slate-600">
              {topic.frontmatter.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
