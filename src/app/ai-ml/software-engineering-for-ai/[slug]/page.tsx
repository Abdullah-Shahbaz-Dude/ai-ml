import { notFound } from "next/navigation";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import PageHero from "@/components/PageHero";

type Params = { slug: string };

export function generateStaticParams() {
  // Temporarily disable all software-engineering-for-ai routes to fix MDX build issue
  return [];
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  // Temporarily disabled to avoid MDX processing
  // const topics = getAiMlSectionTopics("software-engineering-for-ai");
  // const meta = topics.find((t) => t.slug === slug);
  // if (!meta) notFound();

  return (
    <PageHero
      title="Content Temporarily Unavailable"
      subtitle="This section is being updated. Please check back soon."
    />
  );
}
