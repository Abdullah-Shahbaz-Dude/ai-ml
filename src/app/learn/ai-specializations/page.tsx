export default function AiSpecializationsPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / AI Specializations
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          AI Specializations
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Computer Vision, NLP, Generative AI, and Reinforcement Learning — the
          applied tracks where the foundations turn into real systems.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Computer Vision
          </h2>
          Image classification, detection, and segmentation built on top of
          convolutions and modern architectures.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Natural Language Processing
          </h2>
          From word embeddings to transformers and LLMs that read and write
          text.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Generative AI
          </h2>
          VAEs, GANs, diffusion, and autoregressive models that create images,
          audio, and text.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Reinforcement Learning
          </h2>
          Agents that learn by acting in an environment and optimizing long‑term
          reward.
        </div>
      </div>
    </section>
  );
}

