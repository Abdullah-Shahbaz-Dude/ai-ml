"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getProUpgradeCtaLabel } from "@/lib/billing/plans";

type SessionPayload = {
  user: { id: string; email: string | null; name: string } | null;
  entitlements: {
    isPaid: boolean;
    features: string[];
    planId: string | null;
    status: string | null;
    currentPeriodEnd: string | null;
  } | null;
};

export default function AccountClient() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<SessionPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
  }, [searchParams]);

  if (error) {
    return <p className="px-6 py-16 text-sm font-semibold text-rose-700">{error}</p>;
  }

  if (!data) {
    return <p className="px-6 py-16 text-sm text-slate-500">Loading account…</p>;
  }

  if (!data.user) {
    return (
      <div className="px-6 py-16">
        <p className="text-sm text-slate-600">Sign in to view your subscription.</p>
        <Link href="/login?redirect=/account" className="mt-4 inline-block font-bold text-[#0F766E]">
          Sign in
        </Link>
      </div>
    );
  }

  const paid = Boolean(data.entitlements?.isPaid);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-black text-[#0F172A]">Account</h1>
      <p className="mt-2 text-sm text-slate-600">
        {data.user.name} · {data.user.email}
      </p>

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-[#0F172A]">Subscription</h2>
        <p className="mt-2 text-sm text-slate-600">
          Status: {paid ? "AI Tutor Pro active" : "Free tier"}
        </p>
        {data.entitlements?.currentPeriodEnd && (
          <p className="mt-1 text-sm text-slate-600">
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
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A]"
          >
            Study packs
          </Link>
          <Link
            href="/parent-report"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A]"
          >
            Parent weekly report
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-black text-[#0F172A]">Parent accountability</h2>
        <p className="mt-2 text-sm text-slate-600">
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
