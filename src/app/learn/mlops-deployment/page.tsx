import Link from "next/link";
import { getLearnSectionTopics } from "@/lib/content/learn";

export default function MlopsDeploymentPage() {
  const topics = getLearnSectionTopics("mlops-deployment");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / MLOps &amp; Deployment
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          MLOps &amp; Deployment
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Taking models from a notebook into production: serving, monitoring,
          and iterating safely.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {topics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/mlops-deployment/${topic.slug}`}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
          >
            <h2 className="mb-1 text-sm font-semibold text-slate-50">
              {topic.frontmatter.title}
            </h2>
            <p className="text-xs text-slate-300">
              {topic.frontmatter.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

