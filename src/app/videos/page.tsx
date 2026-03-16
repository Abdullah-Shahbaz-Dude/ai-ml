import Link from "next/link";

const videos = [
  {
    slug: "eigenvectors-intuition",
    title: "Eigenvectors: intuition-first",
    description: "Why eigenvectors are the ‘unmixed’ axes of a transformation.",
  },
];

export default function VideosIndexPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Videos
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          Short, focused explanations paired with posts and projects.
        </p>
      </header>

      <div className="grid gap-4">
        {videos.map((v) => (
          <Link
            key={v.slug}
            href={`/videos/${v.slug}`}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm shadow-slate-950/50 transition hover:-translate-y-0.5 hover:border-emerald-400/70 hover:bg-slate-900"
          >
            <h2 className="text-sm font-semibold text-slate-50">{v.title}</h2>
            <p className="mt-2 text-sm text-slate-300">{v.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

