import Link from "next/link";

export default function LearnPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Learn
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          A structured path through machine learning, deep learning, AI
          engineering, RAG, and the math that holds it all together.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
          <Link
          href="/learn/math-for-ai"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Math for AI
          </h2>
          Vectors, dot products, chain rule, eigenvectors, and more — with
          interactive intuition.
        </Link>
        <Link
          href="/learn/machine-learning"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Machine Learning
          </h2>
          Core concepts, loss and optimization, classic algorithms, evaluation,
          and regularization.
        </Link>
        <Link
          href="/learn/deep-learning"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Deep Learning
          </h2>
          Neural networks, training, CNNs, transformers, and generative models.
        </Link>
        <Link
          href="/learn/ai-engineering"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            AI Engineering
          </h2>
          Practical systems: serving, monitoring, and shipping AI into
          products.
        </Link>
      
        <Link
          href="/learn/ai-specializations"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            AI Specializations
          </h2>
          Computer Vision, NLP, Generative AI, Reinforcement Learning — the
          applied tracks.
        </Link>
        <Link
          href="/learn/mlops-deployment"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            MLOps &amp; Deployment
          </h2>
          Model serving, FastAPI, Docker, monitoring, CI/CD for ML, taking
          models to production.
        </Link>
      </div>
    </section>
  );
}

