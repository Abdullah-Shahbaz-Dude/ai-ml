export default function MlopsDeploymentPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / MLOps &amp; Deployment
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          MLOps &amp; Deployment
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Taking models from a notebook into production: serving, monitoring,
          and iterating safely.
        </p>
      </header>

      <div className="space-y-4 text-sm text-slate-200">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Model serving &amp; FastAPI
          </h2>
          How to wrap models behind clean HTTP endpoints, batch vs. streaming,
          and latency considerations.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Docker &amp; containerization
          </h2>
          Packaging dependencies so your models behave the same locally and in
          the cloud.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Monitoring &amp; logging
          </h2>
          Watching distributions, drift, and errors so you know when a deployed
          model is failing.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            CI/CD for ML
          </h2>
          Automating tests, training pipelines, and safe rollouts with versioned
          models.
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="mb-1 text-sm font-semibold text-slate-50">
            Production checklists
          </h2>
          A practical list of things to verify before you ship a model to real
          users.
        </div>
      </div>
    </section>
  );
}

