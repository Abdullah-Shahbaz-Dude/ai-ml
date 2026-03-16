import Link from "next/link";

const projects = [
  {
    slug: "matrix-mixing-eigenvectors",
    title: "Matrix Mixing & Eigenvectors",
    description: "Interactive intuition for symmetric matrices and eigenvectors.",
    tags: ["math", "linear-algebra", "visualization"],
  },
];

export default function ProjectsIndexPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Projects
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Projects are where the math turns into something you can touch.
        </p>
      </header>

      <div className="grid gap-4">
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm shadow-slate-950/50 transition hover:-translate-y-0.5 hover:border-emerald-400/70 hover:bg-slate-900"
          >
            <h2 className="text-sm font-semibold text-slate-50">{p.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{p.description}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-300">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-slate-700 px-2 py-0.5"
                >
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

