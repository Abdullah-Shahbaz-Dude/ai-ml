import { notFound } from "next/navigation";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import LearnTopicPage from "../../LearnTopicPage";
import PageHero from "@/components/PageHero";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all mlops-deployment routes to fix MDX build issue
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;

  // Temporarily disabled to avoid MDX processing
  // const topics = getAiMlSectionTopics("mlops-deployment");
  // const meta = topics.find((t) => t.slug === slug);
  // if (!meta) notFound();

  // Temporarily disabled MDX import
  // const MDX = await import(
  //   `../../../../../content/learn/mlops-deployment/${slug}.mdx`
  // );
  return (
    <PageHero
      title="Content Temporarily Unavailable"
      subtitle="This section is being updated. Please check back soon."
    />
  );
}
