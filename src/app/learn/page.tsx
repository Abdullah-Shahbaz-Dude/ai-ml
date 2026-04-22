import Link from "next/link";

export default function LearnPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Learn
        </h1>
        <p className="max-w-3xl text-base text-slate-600">
          A structured learning journey from mathematics and Python fundamentals
          to production AI systems. Featuring our unique strength in interactive
          mathematics, plus comprehensive coverage of data handling, machine
          learning, generative AI, and production engineering.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {/* 1. Mathematics for Machine Learning */}
        <Link
          href="/learn/math-for-ai"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            Mathematics for Machine Learning
          </h2>
          Vectors, dot products, chain rule, eigenvectors, and more — with
          interactive intuition.
        </Link>

        {/* 2. Python Fundamentals */}
        <Link
          href="/learn/python"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            Python Fundamentals
          </h2>
          Master Python programming essentials and advanced concepts for AI and
          data science applications.
        </Link>

        {/* 3. Data Handling for AI */}
        <Link
          href="/learn/data-handling"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            Data Handling for AI
          </h2>
          Practical data preprocessing, cleaning, and manipulation techniques
          for AI projects.
        </Link>

        {/* 4. Machine Learning */}
        <Link
          href="/learn/machine-learning"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            Machine Learning
          </h2>
          Core concepts, loss and optimization, classic algorithms, evaluation,
          and regularization.
        </Link>

        {/* 5. Deep Learning */}
        <Link
          href="/learn/deep-learning"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            Deep Learning
          </h2>
          Neural networks, training, CNNs, transformers, and advanced
          architectures.
        </Link>

        {/* 6. Generative AI & LLMs */}
        <Link
          href="/learn/generative-ai-llms"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            Generative AI & LLMs
          </h2>
          Large Language Models, prompt engineering, fine-tuning, and generative
          AI applications.
        </Link>

        {/* 7. AI Engineering & Production */}
        <Link
          href="/learn/ai-engineering-production"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            AI Engineering & Production
          </h2>
          MLOps, deployment, software engineering, DSA, and production systems
          for AI.
        </Link>

        {/* 8. AI Specializations */}
        <Link
          href="/learn/ai-specializations"
          className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-base text-slate-700 shadow-sm shadow-slate-200/60 hover:border-emerald-400 hover:bg-slate-100"
        >
          <h2 className="mb-1 text-base font-semibold text-slate-900">
            AI Specializations
          </h2>
          Computer Vision, Natural Language Processing, and other applied AI
          tracks.
        </Link>
      </div>
    </section>
  );
}
