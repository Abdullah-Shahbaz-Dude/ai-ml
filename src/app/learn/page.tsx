import Link from "next/link";

export default function LearnPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Learn
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          A comprehensive learning path from Python fundamentals to advanced AI engineering, 
          covering programming, mathematics, machine learning, and software engineering practices.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/learn/python"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Python Programming
          </h2>
          Master Python fundamentals and advanced concepts for AI and data science applications.
        </Link>
        <Link
          href="/learn/math-for-ai"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Math for AI
          </h2>
          Vectors, dot products, chain rule, eigenvectors, and more — with
          interactive intuition.
        </Link>
        <Link
          href="/learn/machine-learning"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Machine Learning
          </h2>
          Core concepts, loss and optimization, classic algorithms, evaluation,
          and regularization.
        </Link>
        <Link
          href="/learn/deep-learning"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Deep Learning
          </h2>
          Neural networks, training, CNNs, transformers, and generative models.
        </Link>
        <Link
          href="/learn/ai-engineering"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            AI Engineering
          </h2>
          Practical systems: serving, monitoring, and shipping AI into
          products.
        </Link>
        <Link
          href="/learn/ai-specializations"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            AI Specializations
          </h2>
          Computer Vision, NLP, Generative AI, Reinforcement Learning — the
          applied tracks.
        </Link>
        <Link
          href="/learn/mlops-deployment"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            MLOps &amp; Deployment
          </h2>
          Model serving, FastAPI, Docker, monitoring, CI/CD for ML, taking
          models to production.
        </Link>
        <Link
          href="/learn/dsa"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Data Structures &amp; Algorithms
          </h2>
          Master essential DSA concepts with focus on AI and machine learning applications.
        </Link>
        <Link
          href="/learn/software-engineering-for-ai"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Software Engineering for AI
          </h2>
          Learn software engineering best practices for building robust, scalable AI systems.
        </Link>
      </div>
    </section>
  );
}

