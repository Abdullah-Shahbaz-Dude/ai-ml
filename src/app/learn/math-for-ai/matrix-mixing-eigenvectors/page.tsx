export default function MatrixMixingEigenvectorsPage() {
  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / Math for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Matrix mixing &amp; eigenvectors (interactive)
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          This is your original `matrix.html` embedded as a demo. Move the
          sliders to see how a symmetric matrix stretches space and how
          eigenvectors align with the ellipse axes.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 shadow-lg shadow-slate-950/60">
        <div className="aspect-[16/11] w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
          <iframe
            src="/demos/matrix.html"
            title="Matrix Mixing & Eigenvectors"
            className="h-full w-full"
          />
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Tip: set mixing <b className="text-slate-200">b</b> → 0 to watch the
          mixing disappear.
        </p>
      </div>
    </section>
  );
}

