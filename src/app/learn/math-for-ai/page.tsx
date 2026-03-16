import Link from "next/link";

export default function MathForAiPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / Math for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Math for AI
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          The foundations that keep showing up everywhere: vectors, dot product,
          gradients, and the geometry of matrices.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/learn/math-for-ai/vectors"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">Vectors</h2>
          A practical geometric view of vectors and vector spaces.
        </Link>
        <Link
          href="/learn/math-for-ai/dot-product"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Dot product
          </h2>
          Similarity, projections, and why cosine shows up in ML.
        </Link>
        <Link
          href="/learn/math-for-ai/chain-rule"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Chain rule
          </h2>
          The backbone of backpropagation.
        </Link>
        <Link
          href="/learn/math-for-ai/matrix-mixing-eigenvectors"
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 shadow-sm shadow-slate-950/50 hover:border-emerald-400/70 hover:bg-slate-900"
        >
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Matrix mixing & eigenvectors (demo)
          </h2>
          Your interactive visualization embedded inside the site.
        </Link>
      </div>
    </section>
  );
}

