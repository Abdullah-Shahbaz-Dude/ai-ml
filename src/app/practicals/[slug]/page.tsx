import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { PRACTICALS, getPracticalBySlug } from "@/lib/content/practicals";
import { canAccessPractical } from "@/lib/practicals/access";
import { PracticalPrepClient } from "./PracticalPrepClient";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return PRACTICALS.map((practical) => ({ slug: practical.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const practical = getPracticalBySlug(slug);
  if (!practical) return {};
  return buildPageMetadata({
    title: `${practical.shortTitle} Practical & Viva Prep`,
    description: practical.summary,
    path: `/practicals/${practical.slug}`,
    keywords: [practical.title, practical.shortTitle, "Board Practical", "Viva Examiner"],
  });
}

export default async function PracticalPrepPage(props: Props) {
  const { slug } = await props.params;
  const practical = getPracticalBySlug(slug);
  if (!practical) notFound();

  const access = await canAccessPractical(slug);

  return (
    <PracticalPrepClient
      practical={practical}
      locked={!access.allowed}
      isAuthenticated={access.snapshot.isAuthenticated}
    />
  );
}
