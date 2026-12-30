"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ParentReportCard from "@/components/parent-report/ParentReportCard";
import ParentReportActions from "@/components/parent-report/ParentReportActions";
import { buildLocalParentSnapshot } from "@/lib/parent-report/buildSnapshot";
import { BOARD_OPTIONS, GRADE_OPTIONS } from "@/lib/parent-report/labels";
import { readStudentProfile, writeStudentProfile } from "@/lib/parent-report/progressStore";
import type { ParentReportSnapshot } from "@/lib/parent-report/types";
import "@/components/parent-report/parent-report.css";
import type { StudyScope } from "@/lib/dashboard/toolRoutes";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import PageSkeleton from "@/components/ui/PageSkeleton";
import { getProUpgradeCtaLabel } from "@/lib/billing/plans";

type SessionPayload = {
  user: { id: string; email: string | null; name: string } | null;
  entitlements: { isPaid: boolean } | null;
};

type SharePayload = {
  configured: boolean;
  isPro: boolean;
  token: string | null;
  shareUrl: string | null;
  error?: string;
};

export default function ParentReportClient({ embedded = false, scope, previewMode = false, displayNameOverride }: {embedded?: boolean; scope?: StudyScope; previewMode?: boolean; displayNameOverride?: string} = {}) {
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [share, setShare] = useState<SharePayload | null>(null);
  const [snapshot, setSnapshot] = useState<ParentReportSnapshot | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [grade, setGrade] = useState("9th");
  const [board, setBoard] = useState("fbise");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshSnapshot = (nameFallback: string) => {
    const next = buildLocalParentSnapshot(nameFallback, scope);
    if (embedded && displayNameOverride) next.displayName = displayNameOverride;
    setSnapshot(next);
    return next;
  };

  useEffect(() => {
    const profile = readStudentProfile();
    setGrade(scope?.grade ?? profile.grade);
    setBoard(scope?.board ?? profile.board);
    setDisplayName(displayNameOverride ?? profile.displayName);
    refreshSnapshot(displayNameOverride || profile.displayName || "Student");
    if (previewMode) return;

    fetch("/api/auth/session")
      .then((res) => res.json())
      .then(async (json: SessionPayload) => {
        setSession(json);
        const fallback = displayNameOverride || profile.displayName || json.user?.name || "Student";
        if (!embedded && !profile.displayName && json.user?.name) {
          setDisplayName(json.user.name);
          writeStudentProfile({ displayName: json.user.name });
        }
        const local = refreshSnapshot(fallback);
        if (!json.user) return;

        const shareRes = await fetch("/api/parent-report");
        const shareJson = (await shareRes.json()) as SharePayload;
        setShare(shareJson);
        if (shareRes.ok) {
          await fetch("/api/parent-report", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "sync", snapshot: local }),
          }).catch(() => undefined);
        }
      })
      .catch(() => setError("Unable to load account details. You can still preview this week's card."));
    // The report is mounted with a stable dashboard scope.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope?.grade, scope?.board, previewMode, displayNameOverride, embedded]);

  const isPro = Boolean(share?.isPro || session?.entitlements?.isPaid);
  const shareUrl = isPro ? share?.shareUrl ?? null : null;

  const saveProfile = () => {
    writeStudentProfile({ displayName, grade, board });
    const next = refreshSnapshot(displayName || session?.user?.name || "Student");
    setMessage("Student details saved for this week's card.");
    if (session?.user) {
      void fetch("/api/parent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync", snapshot: next }),
      });
    }
  };

  const runShareAction = async (action: "generate" | "regenerate" | "revoke") => {
    setBusy(action);
    setError(null);
    setMessage(null);
    try {
      const local = snapshot ?? refreshSnapshot(displayName || session?.user?.name || "Student");
      const res = await fetch("/api/parent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, snapshot: local }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update the parent link.");
      setShare((prev) => ({
        configured: json.configured ?? prev?.configured ?? true,
        isPro: true,
        token: json.token ?? null,
        shareUrl: json.shareUrl ?? null,
      }));
      setMessage(
        action === "revoke"
          ? "Parent link revoked. The old URL no longer opens this report."
          : "Parent link is ready to copy or share.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update the parent link.");
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setMessage("Parent link copied.");
    } catch {
      setError("Copy failed. Select the link and copy it manually.");
    }
  };

  const preview = useMemo(() => snapshot, [snapshot]);

  if (!preview) {
    return <PageSkeleton label="Preparing this week’s progress card" />;
  }

  return (
    <div className={embedded ? "dashboard-parent-report max-w-4xl" : "mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16"}>
      {embedded ? <DashboardToolHeading title="Progress card & accountability link" description="Preview this week’s study summary and manage your private parent report." /> : <>
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E]">
        Parent weekly report
      </p>
      <h1 className="mt-2 text-3xl font-black text-[#0F172A]">Progress card & accountability link</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Preview this week&apos;s study summary for free. AI Tutor Pro adds a private read-only link that
        parents can open on their phone, plus WhatsApp sharing of the live report.
      </p></>}

      {error ? <p className="mt-4 text-sm font-semibold text-rose-700">{error}</p> : null}
      {message ? <p className="mt-4 text-sm font-semibold text-[#0F766E]">{message}</p> : null}

      {embedded ? <section className="parent-report-controls rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black text-[#0F172A]">Student details</h2><p className="mt-2 text-sm text-slate-600">{displayName || "Student"} · {preview.gradeLabel} · {preview.boardLabel}</p><Link href={previewMode ? "/dashboard/account?" + new URLSearchParams({preview:"student",...(scope ?? {})}).toString() : "/dashboard/account"} className="mt-3 inline-block text-sm font-bold text-teal-600">Edit in Account Settings</Link></section> : <section className="parent-report-controls mt-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-black text-[#0F172A]">Student details</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-bold text-slate-600">
            Display name
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-[#0F172A]"
              maxLength={80}
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Class
            <select
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-[#0F172A]"
            >
              {GRADE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Board
            <select
              value={board}
              onChange={(event) => setBoard(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-[#0F172A]"
            >
              {BOARD_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          onClick={saveProfile}
          className="mt-4 rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white"
        >
          Save details
        </button>
      </section>}

      <section className="parent-report-controls mt-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-black text-[#0F172A]">Parent Progress Link</h2>
        {previewMode ? <p className="mt-2 text-sm text-slate-600">Development preview: private links are disabled. No real account data is changed.</p> : !session?.user ? (
          <p className="mt-2 text-sm text-slate-600">
            <Link href={"/login?redirect=" + encodeURIComponent(embedded ? "/dashboard/tools/parent-report" + (scope ? "?" + new URLSearchParams(scope).toString() : "") : "/parent-report")} className="font-bold text-[#0F766E]">
              Sign in
            </Link>{" "}
            to save this card and manage a parent link.
          </p>
        ) : !isPro ? (
          <div className="mt-3 rounded-2xl bg-slate-50 p-4">
            <p className="text-sm text-slate-600">
              Free accounts can preview the weekly card. The live shareable parent link and
              auto-updating report are included with AI Tutor Pro.
            </p>
            <Link
              href="/pricing"
              className="mt-3 inline-flex rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white"
            >
              {getProUpgradeCtaLabel()}
            </Link>
          </div>
        ) : share && !share.configured ? (
          <p className="mt-2 text-sm text-amber-800">
            Parent link storage is not ready yet. Apply
            `supabase/migrations/20261222120000_parent_weekly_progress_reports.sql` in Supabase, then
            refresh this page. The preview card still works from this device.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {shareUrl ? (
              <p className="break-all rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
                {shareUrl}
              </p>
            ) : (
              <p className="text-sm text-slate-600">No active parent link yet.</p>
            )}
            <div className="flex flex-wrap gap-2">
              {!shareUrl ? (
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void runShareAction("generate")}
                  className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {busy === "generate" ? "Generating…" : "Generate link"}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => void copyLink()}
                    className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white"
                  >
                    Copy link
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void runShareAction("regenerate")}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A] disabled:opacity-60"
                  >
                    {busy === "regenerate" ? "Regenerating…" : "Regenerate"}
                  </button>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void runShareAction("revoke")}
                    className="rounded-xl border border-rose-200 px-4 py-2 text-sm font-bold text-rose-700 disabled:opacity-60"
                  >
                    {busy === "revoke" ? "Revoking…" : "Revoke"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </section>

      <div className="mt-8">
        <ParentReportActions snapshot={preview} shareUrl={shareUrl} />
      </div>
      <div className="mt-4">
        <ParentReportCard snapshot={preview} preview />
      </div>
    </div>
  );
}
