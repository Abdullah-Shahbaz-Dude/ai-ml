import { notFound } from "next/navigation";
import { getConceptBySlug, getSubjectConcepts } from "@/lib/content/concepts";
import ConceptReaderClient from "../../components/ConceptReaderClient";

type Props = {
  params: Promise<{ subject: string; slug: string }>;
};

export async function generateStaticParams() {
  const subjects = ["math", "physics", "computer", "chemistry", "biology", "ai-ml"];
  const params: Array<{ subject: string; slug: string }> = [];

  for (const s of subjects) {
    const concepts = await getSubjectConcepts(s);
    for (const c of concepts) {
      params.push({ subject: s, slug: c.slug });
    }
  }

  return params;
}

export default async function ConceptDetailPage({ params }: Props) {
  const { subject, slug } = await params;
  const concept = await getConceptBySlug(subject, slug);

  if (!concept) {
    notFound();
  }

  return <ConceptReaderClient concept={concept} />;
}
