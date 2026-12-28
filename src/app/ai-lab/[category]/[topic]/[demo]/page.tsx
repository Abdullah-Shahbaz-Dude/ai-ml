import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  getCategory,
  getDemo,
  getTopic,
  getDemoStaticParams,
} from "@/lib/ai-lab/catalog";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import LabBreadcrumbs from "../../../LabBreadcrumbs";
import LabDemoFrame from "../../../LabDemoFrame";

type Props = {
  params: Promise<{ category: string; topic: string; demo: string }>;
};

export function generateStaticParams() {
  return getDemoStaticParams();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category: cSlug, topic: tSlug, demo: dSlug } = await props.params;
  const category = getCategory(cSlug);
  const topic = getTopic(cSlug, tSlug);
  const demo = getDemo(cSlug, tSlug, dSlug);
  if (!category || !topic || !demo) return {};

  const title = `${demo.title} – ${topic.title} Simulation`;
  const description =
    demo.description ||
    `Interactive 3D simulation and visual lab for ${demo.title} on Theory of Intelligence (TOI). Experiment with real parameters and learn intuitively.`;

  return buildPageMetadata({
    title,
    description,
    path: `/ai-lab/${category.slug}/${topic.slug}/${demo.slug}`,
    keywords: [
      demo.title,
      topic.title,
      category.title,
      "AI Lab",
      "Interactive Simulation",
      "Machine Learning Lab",
    ],
  });
}

export default async function AiLabDemoPage(props: Props) {
  const { category: cSlug, topic: tSlug, demo: dSlug } = await props.params;
  const category = getCategory(cSlug);
  const topic = getTopic(cSlug, tSlug);
  const demo = getDemo(cSlug, tSlug, dSlug);
  if (!category || !topic || !demo) notFound();

  const schema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "AI Lab", path: "/ai-lab" },
    { name: category.title, path: `/ai-lab/${category.slug}` },
    { name: topic.title, path: `/ai-lab/${category.slug}/${topic.slug}` },
    {
      name: demo.title,
      path: `/ai-lab/${category.slug}/${topic.slug}/${demo.slug}`,
    },
  ]);

  return (
    <div className="mx-auto max-w-6xl w-full px-4 py-8 sm:py-12 flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <section className="space-y-6">
      <LabBreadcrumbs
        items={[
          { href: "/ai-lab", label: "AI Lab" },
          { href: `/ai-lab/${category.slug}`, label: category.title },
          {
            href: `/ai-lab/${category.slug}/${topic.slug}`,
            label: topic.title,
          },
          { label: demo.title },
        ]}
      />

      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          AI LAB
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {demo.title}
        </h1>
        {demo.description ? (
          <p className="max-w-2xl text-sm text-slate-600">
            {demo.description}
          </p>
        ) : null}
      </header>

      {demo.introMarkdown ? (
        <div className="prose prose-slate max-w-2xl text-sm prose-p:text-slate-600 prose-strong:text-slate-900">
          <ReactMarkdown>{demo.introMarkdown}</ReactMarkdown>
        </div>
      ) : null}

      <LabDemoFrame embed={demo.embed} />
      </section>
    </div>
  );
}
