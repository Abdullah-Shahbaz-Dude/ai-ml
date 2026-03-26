import { notFound } from "next/navigation";
import { getLearnSectionTopics } from "@/lib/content/learn";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all software-engineering-for-ai routes to fix MDX build issue
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const topics = getLearnSectionTopics("software-engineering-for-ai");
  const meta = topics.find((t) => t.slug === slug);
  if (!meta) notFound();

  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / Software Engineering for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {meta.frontmatter.title}
        </h1>
        {meta.frontmatter.description && (
          <p className="max-w-2xl text-sm text-slate-600">
            {meta.frontmatter.description}
          </p>
        )}
        <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
          {meta.frontmatter.date && <span>{meta.frontmatter.date}</span>}
          {meta.frontmatter.readingTime && (
            <span>{meta.frontmatter.readingTime}</span>
          )}
        </div>
      </header>

      <article className="prose prose-slate max-w-none text-sm">
        <div className="rounded-lg border border-slate-200 p-8 text-center">
          <h3 className="font-medium text-slate-900">Content Coming Soon</h3>
          <p className="mt-2 text-sm text-slate-600">
            This Software Engineering for AI tutorial is being prepared. Check back soon for comprehensive content.
          </p>
        </div>
      </article>
    </section>
  );
}
