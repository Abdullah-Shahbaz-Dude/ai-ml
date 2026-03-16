import { notFound } from "next/navigation";
import { getLearnSectionTopics } from "@/lib/content/learn";
import LearnTopicPage from "../../LearnTopicPage";

type Params = { slug: string };

export function generateStaticParams() {
  return getLearnSectionTopics("ai-specializations").map((t) => ({
    slug: t.slug,
  }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const topics = getLearnSectionTopics("ai-specializations");
  const meta = topics.find((t) => t.slug === slug);
  if (!meta) notFound();

  const MDX = await import(
    `../../../../../content/learn/ai-specializations/${slug}.mdx`
  );
  return (
    <LearnTopicPage
      Content={MDX.default}
      meta={meta}
      sectionLabel="AI Specializations"
    />
  );
}
