import { notFound } from "next/navigation";
import { getLearnSectionTopics } from "@/lib/content/learn";
import LearnTopicPage from "../../LearnTopicPage";

type Params = { slug: string };

export function generateStaticParams() {
  return getLearnSectionTopics("mlops-deployment").map((t) => ({
    slug: t.slug,
  }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const topics = getLearnSectionTopics("mlops-deployment");
  const meta = topics.find((t) => t.slug === slug);
  if (!meta) notFound();

  const MDX = await import(
    `../../../../../content/learn/mlops-deployment/${slug}.mdx`
  );
  return (
    <LearnTopicPage
      Content={MDX.default}
      meta={meta}
      sectionLabel="MLOps & Deployment"
    />
  );
}
