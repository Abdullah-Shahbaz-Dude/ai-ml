import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import LearnTopicPage from "../../LearnTopicPage";

export const metadata: Metadata = {
  title: "RAG & LLMs (Updating)",
  robots: { index: false, follow: true },
};

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all rag-and-llms routes to fix MDX build issue
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  // Temporarily disabled to avoid MDX processing
  // const topics = getAiMlSectionTopics("rag-and-llms");
  // const meta = topics.find((t) => t.slug === slug);
  // if (!meta) notFound();

  // Temporarily disabled MDX import
  // const MDX = await import(
  //   `../../../../../content/ai-ml/rag-and-llms/${slug}.mdx`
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
