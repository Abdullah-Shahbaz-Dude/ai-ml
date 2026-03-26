import { notFound } from "next/navigation";
import { getLearnSectionTopics } from "@/lib/content/learn";
import LearnTopicPage from "../../LearnTopicPage";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all ai-engineering routes to fix MDX build issue
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const topics = getLearnSectionTopics("ai-engineering");
  const meta = topics.find((t) => t.slug === slug);
  if (!meta) notFound();

  const MDX = await import(
    `../../../../../content/learn/ai-engineering/${slug}.mdx`
  );
  return (
    <LearnTopicPage
      Content={MDX.default}
      meta={meta}
      sectionLabel="AI Engineering"
    />
  );
}
