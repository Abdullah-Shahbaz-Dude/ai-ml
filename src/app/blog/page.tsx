import Link from "next/link";

const posts = [
  {
    slug: "why-im-learning-ai-as-a-physicist",
    title: "Why I’m learning AI as a physicist",
    description:
      "The moment I realized ML is the same kind of thinking as physics — just with data.",
    date: "2026-03-16",
    readingTime: "6 min",
    category: "Learning in Public",
    tag: "physics",
  },
];

const filters = [
  "All",
  "From Scratch",
  "Intuition First",
  "Physics Connection",
  "Paper Breakdown",
  "Learning in Public",
];

export default function BlogIndexPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Blog
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Standalone posts: opinions, paper breakdowns, learning updates, and
          deep dives that don’t belong to a series.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            className="rounded-full border border-slate-800 bg-slate-900/60 px-3 py-1 text-[11px] text-slate-200 hover:border-emerald-400/60"
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {posts.map((p) => (
          <Link
            key={p.slug}
            href={`/blog/${p.slug}`}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm shadow-slate-950/50 transition hover:-translate-y-0.5 hover:border-emerald-400/70 hover:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-50">{p.title}</h2>
              <span className="text-[11px] text-slate-400">
                {p.date} · {p.readingTime}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-300">{p.description}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <span className="rounded-full border border-slate-700 px-2 py-0.5 text-slate-300">
                {p.category}
              </span>
              <span className="rounded-full border border-slate-700 px-2 py-0.5 text-slate-300">
                {p.tag}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

