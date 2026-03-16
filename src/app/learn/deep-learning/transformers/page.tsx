import Link from "next/link";

export default function DlTransformersPage() {
  return (
    <section className="space-y-5">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Transformers
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Coming soon: attention, residual streams, and why scaling works.
        </p>
      </header>

      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
        <p className="text-xs text-slate-400">
          Example SEO-friendly URL your structure supports:
        </p>
        <p className="mt-2 font-mono text-[11px] text-emerald-200">
          /learn/deep-learning/transformers/attention-mechanism
        </p>
        <p className="mt-3 text-xs text-slate-400">
          We&apos;ll render that as an article page once the MDX content system is
          added.
        </p>
        <Link
          href="/learn/deep-learning/transformers/attention-mechanism"
          className="mt-3 inline-flex rounded-md border border-slate-700 bg-slate-950 px-3 py-1 text-[11px] text-slate-200 hover:border-emerald-400/70"
        >
          Open placeholder: Attention Mechanism
        </Link>
      </div>
    </section>
  );
}

