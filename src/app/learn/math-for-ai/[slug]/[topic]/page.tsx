import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import { getLearnSectionTopics } from "@/lib/content/learn";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getLearnSectionTopics("math-for-ai");
  return topics
    .filter((t) => !!t.frontmatter.category)
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;

  const topics = getLearnSectionTopics("math-for-ai");
  const meta = topics.find((t) => t.slug === topic);
  const metaCategory = meta?.frontmatter.category ?? "";
  if (meta && metaCategory !== slug) {
    notFound();
  }

  const mdxPath = path.join(
    process.cwd(),
    "content",
    "learn",
    "math-for-ai",
    `${topic}.mdx`,
  );

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#f7f9fb] px-4 py-10 sm:py-12">
        <div className="mx-auto w-full max-w-4xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 sm:p-10">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Learn / Math for AI / {slug}
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              {meta?.frontmatter.title ?? topic}
            </h1>
            {meta?.frontmatter.description ? (
              <p className="mt-2 text-slate-600">
                {meta.frontmatter.description}
              </p>
            ) : null}

            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6">
              <div className="text-sm font-semibold text-slate-900">
                Content coming soon
              </div>
              <div className="mt-2 text-sm text-slate-600">
                Create this file to publish the lesson:
              </div>
              <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                {mdxPath}
              </pre>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f7f9fb] px-4 py-10 sm:py-12">
      <div className="mx-auto w-full max-w-4xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 sm:p-10">
          <div className="mb-6">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Learn / Math for AI / {slug}
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
              {meta?.frontmatter.title ?? topic}
            </h1>
            {meta?.frontmatter.description ? (
              <p className="mt-2 text-slate-600">
                {meta.frontmatter.description}
              </p>
            ) : null}
          </div>

          <article className="prose prose-lg dark:prose-invert">
            <ReactMarkdown>{content}</ReactMarkdown>
          </article>
        </div>
      </div>
    </div>
  );
}
