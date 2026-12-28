import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { DERIVATIONS, getDerivationBySlug } from "@/lib/content/derivationsBank";
import { getDerivationAccess } from "@/lib/derivations/access";
import { DerivationBuilderClient } from "./DerivationBuilderClient";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return DERIVATIONS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const derivation = getDerivationBySlug(slug);
  if (!derivation) {
    return buildPageMetadata({
      title: "Derivation not found",
      description: "This board derivation is not in the TOI bank.",
      path: `/derivations/${slug}`,
    });
  }
  return buildPageMetadata({
    title: `${derivation.title} — Derivation Builder`,
    description: derivation.statement.replace(/\$/g, ""),
    path: `/derivations/${derivation.slug}`,
    keywords: [derivation.title, derivation.chapter, derivation.subject, "BISE derivation"],
  });
}

export default async function DerivationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const derivation = getDerivationBySlug(slug);
  if (!derivation) notFound();
  const access = await getDerivationAccess();
  const locked = !derivation.isFree && !access.isPro;

  return (
    <DerivationBuilderClient
      derivation={
        locked
          ? {
              ...derivation,
              steps: derivation.steps.slice(0, 1).map((step) => ({
                ...step,
                choices: [],
                accept: [],
                equation: "",
                justification: "Unlock the Pro bank to reveal the remaining board steps.",
              })),
            }
          : derivation
      }
      locked={locked}
      initialIsPro={access.isPro}
      initialSignedIn={Boolean(access.userId)}
      initialUserId={access.userId}
    />
  );
}
