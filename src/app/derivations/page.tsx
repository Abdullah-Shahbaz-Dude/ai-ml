import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { listDerivationSummaries } from "@/lib/content/derivationsBank";
import { getDerivationAccess } from "@/lib/derivations/access";
import { DerivationsHubClient } from "./DerivationsHubClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Interactive Derivation & Proof Builder (Matric & FSc)",
  description:
    "Practise high-yield Punjab BISE and FBISE Physics and Mathematics derivations with guided step marking, exam recall, and a live BISE rubric score.",
  path: "/derivations",
  keywords: [
    "FSc Physics derivations",
    "Punjab Board long questions",
    "FBISE proofs",
    "projectile motion derivation",
    "binomial theorem proof",
    "BISE step marking",
  ],
});

export default async function DerivationsPage() {
  const access = await getDerivationAccess();
  return (
    <DerivationsHubClient
      items={listDerivationSummaries()}
      initialIsPro={access.isPro}
      initialSignedIn={Boolean(access.userId)}
      initialUserId={access.userId}
    />
  );
}
