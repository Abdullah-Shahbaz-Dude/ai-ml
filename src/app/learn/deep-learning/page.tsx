import Link from "next/link";
import { getLearnSectionTopics } from "@/lib/content/learn";

export default function DeepLearningPage() {
  const mdxTopics = getLearnSectionTopics("deep-learning");

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / Deep Learning
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Deep Learning
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Neural networks as compositions of linear maps plus nonlinearities —
          and the training dynamics that make them work.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {mdxTopics.map((topic) => (
          <Link
            key={topic.slug}
            href={`/learn/deep-learning/${topic.slug}`}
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
          href="/learn/deep-learning/neural-networks"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Neural networks
          </h2>
          Perceptrons, activations, and representations.
        </Link>
        <Link
          href="/learn/deep-learning/training"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">Training</h2>
          Backprop, optimizers, and stability.
        </Link>
        <Link
          href="/learn/deep-learning/cnns"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">CNNs</h2>
          Convolutions, locality, and vision models.
        </Link>
        <Link
          href="/learn/deep-learning/transformers"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Transformers
          </h2>
          Attention, scaling laws, and sequence modeling.
        </Link>
        <Link
          href="/learn/deep-learning/generative-models"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Generative models
          </h2>
          Diffusion, autoregressive models, and sampling.
        </Link>
      </div>
    </section>
  );
}

