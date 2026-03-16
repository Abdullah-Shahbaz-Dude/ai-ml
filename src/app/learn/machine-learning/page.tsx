import Link from "next/link";
import { getLearnSectionTopics } from "@/lib/content/learn";

export default function MachineLearningPage() {
  const mdxTopics = getLearnSectionTopics("machine-learning");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / Machine Learning
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Machine Learning
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          The classical foundation: how learning is defined, trained, evaluated,
          and regularized.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {mdxTopics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/machine-learning/${topic.slug}`}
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
        <Link
          href="/learn/machine-learning/core-concepts"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Core concepts
          </h2>
          Data, features, models, and what “learning” means.
        </Link>
        <Link
          href="/learn/machine-learning/loss-and-optimization"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Loss &amp; optimization
          </h2>
          Objectives, gradients, and why descent works.
        </Link>
        <Link
          href="/learn/machine-learning/classic-algorithms"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Classic algorithms
          </h2>
          Linear regression, kNN, trees, SVMs, and more.
        </Link>
        <Link
          href="/learn/machine-learning/evaluation"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Evaluation
          </h2>
          Train/val/test, metrics, and failure modes.
        </Link>
        <Link
          href="/learn/machine-learning/regularization"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Regularization
          </h2>
          Bias-variance, overfitting, and constraints.
        </Link>
      </div>
    </section>
  );
}

