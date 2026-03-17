import Link from "next/link";
import { getLearnSectionTopics } from "@/lib/content/learn";

export default function AiSpecializationsPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / AI Specializations
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Specializations
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Computer Vision, NLP, Generative AI, and Reinforcement Learning — the
          applied tracks where the foundations turn into real systems.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {getLearnSectionTopics("ai-specializations").map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/ai-specializations/${topic.slug}`}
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

