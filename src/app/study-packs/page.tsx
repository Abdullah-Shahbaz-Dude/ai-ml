import Link from "next/link";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { listStudyPackSummaries } from "@/lib/content/studyPacks";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { userHasFeature } from "@/lib/billing/entitlements";
import { FEATURE_STUDY_PACKS, getProStartingPriceLabel } from "@/lib/billing/plans";

export const metadata: Metadata = buildPageMetadata({
  title: "Paid Study Packs",
  description: "Server-gated STEM and AI study packs for AI Tutor Pro subscribers.",
  path: "/study-packs",
});

export default async function StudyPacksPage() {
  const packs = listStudyPackSummaries();
  const user = await getAuthenticatedUser();
  const allowed = user ? await userHasFeature(user.id, FEATURE_STUDY_PACKS) : false;

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-black text-[#0F172A]">Study packs</h1>
      <p className="mt-2 text-sm text-slate-600">
        Pack contents are loaded from a server API that checks your subscription in the database.
      </p>
      {!allowed && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          These packs require AI Tutor Pro, starting from {getProStartingPriceLabel()}.{" "}
          <Link href="/pricing" className="font-bold underline">
            View pricing
          </Link>
        </p>
      )}
      <div className="mt-8 grid gap-4">
        {packs.map((pack) => (
          <Link
            key={pack.slug}
            href={`/study-packs/${pack.slug}`}
            className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#00D2B4]"
          >
            <h2 className="text-lg font-black text-[#0F172A]">{pack.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{pack.summary}</p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              {pack.audience}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
