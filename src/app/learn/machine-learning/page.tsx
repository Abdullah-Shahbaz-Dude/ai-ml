import Link from "next/link";
import { getLearnSectionTopics } from "@/lib/content/learn";

export default function MachineLearningPage() {
  const mdxTopics = getLearnSectionTopics("machine-learning");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / Machine Learning
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Machine Learning
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          The classical foundation: how learning is defined, trained, evaluated,
          and regularized.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {mdxTopics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/machine-learning/${topic.slug}`}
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
        <Link
          href="/learn/machine-learning/core-concepts"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Core concepts
          </h2>
          Data, features, models, and what “learning” means.
        </Link>
        <Link
          href="/learn/machine-learning/loss-and-optimization"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Loss &amp; optimization
          </h2>
          Objectives, gradients, and why descent works.
        </Link>
        <Link
          href="/learn/machine-learning/classic-algorithms"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Classic algorithms
          </h2>
          Linear regression, kNN, trees, SVMs, and more.
        </Link>
        <Link
          href="/learn/machine-learning/evaluation"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Evaluation
          </h2>
          Train/val/test, metrics, and failure modes.
        </Link>
        <Link
          href="/learn/machine-learning/regularization"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Regularization
          </h2>
          Bias-variance, overfitting, and constraints.
        </Link>
      </div>
    </section>
  );
}

