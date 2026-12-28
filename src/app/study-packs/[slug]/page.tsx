import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { userHasFeature } from "@/lib/billing/entitlements";
import { FEATURE_STUDY_PACKS, getProUpgradeCtaLabel } from "@/lib/billing/plans";
import { getStudyPack } from "@/lib/content/studyPacks";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pack = getStudyPack(slug);
  if (!pack) {
    return { title: "Study Pack Not Found", robots: { index: false, follow: true } };
  }
  return buildPageMetadata({
    title: pack.title,
    description: pack.summary,
    path: `/study-packs/${slug}`,
    noIndex: true,
    follow: true,
  });
}

export default async function StudyPackDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pack = getStudyPack(slug);
  if (!pack) notFound();

  const user = await getAuthenticatedUser();
  const allowed = user ? await userHasFeature(user.id, FEATURE_STUDY_PACKS) : false;

  if (!allowed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-black text-[#0F172A]">{pack.title}</h1>
        <p className="mt-3 text-sm text-slate-600">
          This pack is available to AI Tutor Pro subscribers on Monthly, Exam Season Pass, or
          Annual. Access is checked on the server.
        </p>
        <Link
          href="/pricing"
          className="mt-6 inline-flex rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white"
        >
          {getProUpgradeCtaLabel()}
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-slate-400">{pack.audience}</p>
      <h1 className="mt-2 text-3xl font-black text-[#0F172A]">{pack.title}</h1>
      <p className="mt-3 text-slate-600">{pack.summary}</p>
      <div className="mt-10 space-y-8">
        {pack.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-black text-[#0F172A]">{section.heading}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
