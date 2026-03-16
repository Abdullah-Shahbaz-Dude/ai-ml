export default function NewsletterPage() {
  const issues = [
    { title: "Issue #1 — Starting from vectors", date: "2026-03-16" },
    { title: "Issue #2 — Dot product as projection", date: "2026-03-23" },
    { title: "Issue #3 — Chain rule and gradients", date: "2026-03-30" },
  ];

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Newsletter
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          A short weekly (or biweekly) note: what I learned, what I built, and
          what I’m thinking about next.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <h2 className="text-sm font-semibold text-slate-50">Sign up</h2>
        <p className="mt-1 text-sm text-slate-300">
          Wire this to your provider later (Buttondown/Mailchimp/custom API).
        </p>
        <form className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            placeholder="you@email.com"
            className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/70 focus:outline-none"
          />
          <button
            type="button"
            className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-200 hover:bg-emerald-500/15"
          >
            Subscribe
          </button>
        </form>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-50">Latest issues</h2>
        <ul className="space-y-2">
          {issues.map((i) => (
            <li
              key={i.title}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-200"
            >
              <div className="flex items-center justify-between gap-2">
                <span>{i.title}</span>
                <span className="text-[11px] text-slate-400">{i.date}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

