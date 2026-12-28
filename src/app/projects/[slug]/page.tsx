import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Interactive Project",
  robots: { index: false, follow: true },
};

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  return (
    <section className="space-y-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
        Projects
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        {slug.replaceAll("-", " ")}
      </h1>
      <p className="max-w-2xl text-sm text-slate-600">
        Placeholder. Next step: implement the full Project layout (Problem →
        Math → Implementation → Interactive demo → What I learned), backed by
        MDX content and project frontmatter.
      </p>
    </section>
  );
}

