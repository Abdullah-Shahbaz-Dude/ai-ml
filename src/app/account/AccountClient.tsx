"use client";

import ProfileSettingsForm from "./ProfileSettingsForm";
import type { DashboardRole } from "@/lib/dashboard/roles";
import type { StudyScope } from "@/lib/dashboard/toolRoutes";
import PageSkeleton from "@/components/ui/PageSkeleton";
import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import { useSearchParams } from "next/navigation";
import { getProUpgradeCtaLabel } from "@/lib/billing/plans";

type SessionPayload = {
  user: { id: string; email: string | null; name: string; role?: DashboardRole|null; studyScope?: StudyScope|null } | null;
  entitlements: {
    isPaid: boolean;
    features: string[];
    planId: string | null;
    status: string | null;
    currentPeriodEnd: string | null;
  } | null;
};

export default function AccountClient({previewRole,previewScope,embedded=false}: {previewRole?:DashboardRole;previewScope?:StudyScope;embedded?:boolean} = {}) {
  const searchParams = useSearchParams();
  const [data, setData] = useState<SessionPayload | null>(previewRole ? {user:{id:"preview",name:"Sample "+previewRole,email:"preview@example.invalid",role:previewRole,studyScope:previewScope},entitlements:null} : null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (previewRole) return;
    const tracker = searchParams.get("tracker");
    const url = tracker
      ? `/api/billing/status?tracker=${encodeURIComponent(tracker)}`
      : "/api/auth/session";

    fetch(url)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Unable to load account.");
        if (tracker) {
          const sessionRes = await fetch("/api/auth/session");
          const sessionJson = await sessionRes.json();
          setData({
            user: sessionJson.user,
            entitlements: json.entitlements ?? sessionJson.entitlements,
          });
        } else {
          setData(json);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load account."));
  }, [previewRole,searchParams]);

  if (error) {
    return <p className="px-6 py-16 text-sm font-semibold text-rose-700">{error}</p>;
  }

  if (!data) {
    return <PageSkeleton label="Loading account" />;
  }

  if (!data.user) {
    return (
      <div className="px-6 py-16">
        <p className="text-sm text-slate-600 dark:text-slate-400">Sign in to view your subscription.</p>
        <Link href="/login?redirect=/account" className="mt-4 inline-block font-bold text-[#0F766E]">
          Sign in
        </Link>
      </div>
    );
  }

  const paid = Boolean(data.entitlements?.isPaid);

  return (
    <div className={embedded ? "w-full max-w-4xl space-y-5" : "mx-auto w-full max-w-3xl space-y-6 px-4 py-10 text-slate-900 sm:px-6 dark:text-slate-100"}>
      {embedded ? <DashboardToolHeading
        inFlow
        title="Account settings"
        description={previewRole ? "Development preview — no real account changes" : data.user.email}
        actions={<Link href={previewRole ? "/dashboard?" + new URLSearchParams({preview:previewRole,...(data.user.studyScope ?? {})}) : "/dashboard"} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-slate-700">Back to dashboard</Link>}
      /> : (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-black">Account settings</h1><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{previewRole ? "Development preview — no real account changes" : data.user.email}</p></div>
        <Link href={previewRole ? "/dashboard?" + new URLSearchParams({preview:previewRole,...(data.user.studyScope ?? {})}) : "/dashboard"} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-slate-700">Back to dashboard</Link>
      </div>
      )}
      <ProfileSettingsForm initialName={data.user.name} role={data.user.role ?? null} scope={data.user.studyScope} preview={Boolean(previewRole)} onSaved={(name,scope)=>setData(prev=>prev?.user?{...prev,user:{...prev.user,name,studyScope:scope}}:prev)} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Subscription</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Status: {paid ? "AI Tutor Pro active" : "Free tier"}
        </p>
        {data.entitlements?.currentPeriodEnd && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Current period ends {new Date(data.entitlements.currentPeriodEnd).toLocaleDateString()}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/pricing"
            className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white"
          >
            {paid ? "Manage billing" : getProUpgradeCtaLabel()}
          </Link>
          <Link
            href="/study-packs"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-900 dark:text-slate-100"
          >
            Study packs
          </Link>
          <Link
            href="/parent-report"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-900 dark:text-slate-100"
          >
            Parent weekly report
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">Parent accountability</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Preview this week&apos;s study card for free. Pro unlocks a private read-only parent link,
          WhatsApp sharing, and weekly auto-updates.
        </p>
        <Link
          href="/parent-report"
          className="mt-4 inline-flex rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white"
        >
          Open parent report
        </Link>
      </div>
    </div>
  );
}
