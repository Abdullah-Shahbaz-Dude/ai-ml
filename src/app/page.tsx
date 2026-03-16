export default function Home() {
  return (
    <section className="space-y-10">
      <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] md:items-center">
        <div className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Learning AI in public
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
            First Principles AI
            <span className="block text-emerald-300">
              from vectors to transformers.
            </span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-300">
            This site is a living notebook of my journey from physics to AI
            engineering. Every post is built from first principles: start with
            the math and intuition, then layer on code and projects.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-lg shadow-slate-950/70">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
            Start here
          </p>
          <ol className="space-y-2 text-xs text-slate-200">
            <li>1. Read the three core math posts: vectors, dot product, chain rule.</li>
            <li>2. Follow the gradient descent series to see optimization as geometry.</li>
            <li>3. Play with the matrix mixing demo under Math for AI.</li>
            <li>4. Move into neural networks, backprop, and deep learning projects.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
