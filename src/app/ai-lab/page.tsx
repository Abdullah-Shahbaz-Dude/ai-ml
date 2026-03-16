export default function AiLabPage() {
  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          AI LAB
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          AI LAB – interactive intuition
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          A sandbox for visualizing the math and mechanics behind Machine
          Learning and AI. This is where interactive demos live.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-50">
          Matrix mixing &amp; eigenvectors
        </h2>
        <p className="max-w-2xl text-sm text-slate-300">
          Your original matrix demo, embedded here. Move the sliders to see how
          a symmetric matrix stretches and rotates space, and how eigenvectors
          become the “unmixed” axes.
        </p>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-3 shadow-lg shadow-slate-950/60">
          <div className="aspect-[16/11] w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
            <iframe
              src="/demos/matrix.html"
              title="Matrix Mixing & Eigenvectors"
              className="h-full w-full"
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-50">
          Coming soon to the lab
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-200">
            <h3 className="mb-1 text-sm font-semibold text-slate-50">
              Gradient Descent Surface
            </h3>
            Visualize a 3D loss surface and watch gradient descent walk across
            it step by step.
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-200">
            <h3 className="mb-1 text-sm font-semibold text-slate-50">
              Neural Network Training
            </h3>
            See activations, weights, and loss evolve as a tiny network trains
            on a toy dataset.
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-200">
            <h3 className="mb-1 text-sm font-semibold text-slate-50">
              Attention Maps
            </h3>
            Explore how attention weights move across a short sequence in a
            toy transformer layer.
          </div>
        </div>
      </section>
    </section>
  );
}

