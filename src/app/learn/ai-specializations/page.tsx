export default function AiSpecializationsPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / AI Specializations
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Specializations
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Computer Vision and Natural Language Processing — the core applied AI tracks 
          where foundational knowledge transforms into specialized real-world systems.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60">
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Computer Vision
          </h2>
          <p className="text-xs text-slate-600">
            Image processing, CNNs, object detection, image segmentation, and visual AI applications.
          </p>
        </div>
        
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-sm shadow-slate-200/60">
          <h2 className="mb-1 text-sm font-semibold text-slate-900">
            Natural Language Processing
          </h2>
          <p className="text-xs text-slate-600">
            Text processing, transformers, sentiment analysis, named entity recognition, and language AI.
          </p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center">
        <h3 className="font-medium text-slate-900">Specialized Applied Tracks</h3>
        <p className="mt-2 text-sm text-slate-600">
          Focused curriculum for Computer Vision and NLP specializations coming soon. 
          Note: Generative AI & LLMs now has its own dedicated section.
        </p>
      </div>
    </section>
  );
}

