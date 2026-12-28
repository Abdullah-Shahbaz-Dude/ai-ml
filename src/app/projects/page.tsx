import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Interactive Math & AI Projects",
  description:
    "Hands-on interactive visualizations and mathematical intuition projects turning linear algebra and machine learning theory into live systems.",
  path: "/projects",
  keywords: ["AI Projects", "Linear Algebra Visualization", "Interactive Math"],
});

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
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Projects
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Projects are where the math turns into something you can touch.
        </p>
      </header>

      <div className="grid gap-4">
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm shadow-slate-200/60 transition hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-slate-100"
          >
            <h2 className="text-sm font-semibold text-slate-900">{p.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{p.description}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-slate-200 px-2 py-0.5"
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

