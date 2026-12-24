import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getConceptBySlug, getSubjectConcepts } from "@/lib/content/concepts";
import {
  buildBreadcrumbSchema,
  buildPageMetadata,
  SITE_URL,
} from "@/lib/seo";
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { subject, slug } = await params;
  const concept = await getConceptBySlug(subject, slug);
  if (!concept) {
    return { title: "Concept Not Found", robots: { index: false, follow: true } };
  }

  return buildPageMetadata({
    title: `${concept.title} – ${concept.domain} Concept`,
    description:
      concept.summary ||
      `First-principles explanation, intuition, and formulas for ${concept.title} in ${concept.domain}.`,
    path: `/concepts/${subject}/${slug}`,
    type: "article",
    keywords: [concept.title, concept.domain, subject, ...concept.tags],
  });
}

export default async function ConceptDetailPage({ params }: Props) {
  const { subject, slug } = await params;
  const concept = await getConceptBySlug(subject, slug);

  if (!concept) {
    notFound();
  }

  const conceptUrl = `${SITE_URL}/concepts/${subject}/${slug}`;
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Concept Library", path: "/concepts" },
    { name: concept.title, path: `/concepts/${subject}/${slug}` },
  ]);
  const termSchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: concept.title,
    description: concept.summary,
    url: conceptUrl,
    inDefinedTermSet: `${SITE_URL}/concepts`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbSchema, termSchema]),
        }}
      />
      <ConceptReaderClient concept={concept} />
    </>
  );
}
