import Link from "next/link";

export default function Home() {
  return (
    <section className="space-y-12">
      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] md:items-center">
        <div className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Learning AI in public by dev
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            First Principles AI
            <span className="block text-emerald-600">
              from vectors to transformers.
            </span>
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600">
            This site is a living notebook of my journey from physics to AI
            engineering. Every post is built from first principles: start with
            the math and intuition, then layer on code and projects.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-lg shadow-slate-200/60">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
            Start here
          </p>
          <ol className="space-y-2 text-xs text-slate-700">
            <li>
              1. Read the three core math posts: vectors, dot product, chain
              rule.
            </li>
            <li>
              2. Follow the gradient descent series to see optimization as
              geometry.
            </li>
            <li>3. Play with the matrix mixing demo under Math for AI.</li>
            <li>
              4. Move into neural networks, backprop, and deep learning
              projects.
            </li>
          </ol>
        </div>
      </div>

      {/* Learning Categories - Beautiful Gradient Icon Cards */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Explore Learning Paths
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Comprehensive AI education from fundamentals to production. Choose
            your learning journey.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {/* 1. Python - Foundation (Beginner) */}
          <Link
            href="/learn/python"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-500 via-yellow-600 to-orange-600 p-4 text-white shadow-lg shadow-yellow-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-yellow-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">Python</h3>
                <p className="text-[10px] opacity-90">Foundation</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 2. Math for AI - Mathematical Foundation */}
          <Link
            href="/learn/math-for-ai"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-pink-500 via-pink-600 to-rose-700 p-4 text-white shadow-lg shadow-pink-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-pink-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">Math for AI</h3>
                <p className="text-[10px] opacity-90">Foundation</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 3. Data Handling - Data Skills */}
          <Link
            href="/learn/data-handling"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-700 p-4 text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-blue-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">Data Handling</h3>
                <p className="text-[10px] opacity-90">Processing</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 4. Machine Learning - Core ML */}
          <Link
            href="/learn/machine-learning"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 p-4 text-white shadow-lg shadow-emerald-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">Machine Learning</h3>
                <p className="text-[10px] opacity-90">Core ML</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 5. Deep Learning - Advanced ML */}
          <Link
            href="/learn/deep-learning"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500 via-red-600 to-rose-700 p-4 text-white shadow-lg shadow-red-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-red-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">Deep Learning</h3>
                <p className="text-[10px] opacity-90">Neural Nets</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 6. AI Specializations - Domain Expertise */}
          <Link
            href="/learn/ai-specializations"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-700 p-4 text-white shadow-lg shadow-purple-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">AI Specializations</h3>
                <p className="text-[10px] opacity-90">CV & NLP</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 7. Generative AI & LLMs - Cutting Edge */}
          <Link
            href="/learn/generative-ai-llms"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-700 p-4 text-white shadow-lg shadow-orange-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">Generative AI</h3>
                <p className="text-[10px] opacity-90">LLMs & GPT</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>

          {/* 8. AI Engineering - Production Expert */}
          <Link
            href="/learn/ai-engineering"
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-600 via-slate-700 to-gray-800 p-4 text-white shadow-lg shadow-slate-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-slate-500/40"
          >
            <div className="relative z-10 flex flex-col items-center space-y-2">
              <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="text-xs font-semibold">AI Engineering</h3>
                <p className="text-[10px] opacity-90">Production</p>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
