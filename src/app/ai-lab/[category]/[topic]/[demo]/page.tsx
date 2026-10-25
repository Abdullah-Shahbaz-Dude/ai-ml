import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  getCategory,
  getDemo,
  getTopic,
  getDemoStaticParams,
} from "@/lib/ai-lab/catalog";
import LabBreadcrumbs from "../../../LabBreadcrumbs";
import LabDemoFrame from "../../../LabDemoFrame";

type Props = {
  params: Promise<{ category: string; topic: string; demo: string }>;
};

export function generateStaticParams() {
  return getDemoStaticParams();
}

export default async function AiLabDemoPage(props: Props) {
  const { category: cSlug, topic: tSlug, demo: dSlug } = await props.params;
  const category = getCategory(cSlug);
  const topic = getTopic(cSlug, tSlug);
  const demo = getDemo(cSlug, tSlug, dSlug);
  if (!category || !topic || !demo) notFound();

  return (
    <div className="mx-auto max-w-6xl w-full px-4 py-8 sm:py-12 flex-1">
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
