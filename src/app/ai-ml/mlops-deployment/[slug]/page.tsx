import { notFound } from "next/navigation";
import { getLearnSectionTopics } from "@/lib/content/ai-ml";
import LearnTopicPage from "../../LearnTopicPage";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all mlops-deployment routes to fix MDX build issue
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;

  // Temporarily disabled to avoid MDX processing
  // const topics = getLearnSectionTopics("mlops-deployment");
  // const meta = topics.find((t) => t.slug === slug);
  // if (!meta) notFound();

  // Temporarily disabled MDX import
  // const MDX = await import(
  //   `../../../../../content/learn/mlops-deployment/${slug}.mdx`
  // );
  return (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold text-slate-900">
        Content Temporarily Unavailable
      </h1>
      <p className="mt-4 text-slate-600">
        This section is being updated. Please check back soon.
      </p>
    </div>
  );
}
