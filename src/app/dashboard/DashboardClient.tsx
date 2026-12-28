"use client";

import { useEffect, useMemo, useState } from "react";
import { buildLocalParentSnapshot } from "@/lib/parent-report/buildSnapshot";
import { whatsappHref } from "@/components/parent-report/ParentReportActions";
import ParentDashboardView from "@/components/dashboard/ParentDashboardView";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RolePicker from "@/components/dashboard/RolePicker";
import Link from "next/link";
import StudentDashboardView from "@/components/dashboard/StudentDashboardView";
import TeacherDashboardView from "@/components/dashboard/TeacherDashboardView";
import { buildLiveDashboard } from "@/lib/dashboard/aggregate";
import { DEMO_DASHBOARD } from "@/lib/dashboard/demo";
import { isDashboardRole, type DashboardRole } from "@/lib/dashboard/roles";
import {
  persistBoardClass,
  readSampleViewPreference,
  writeSampleView,
} from "@/lib/dashboard/storage";
import type { DashboardBoardId, DashboardGradeId, DashboardSnapshot } from "@/lib/dashboard/types";

type SessionPayload = {
  user: { id: string; email: string | null; name: string; role: DashboardRole | null; roleUnavailable: boolean } | null;
  entitlements: { isPaid: boolean } | null;
};

type SharePayload = {
  configured: boolean;
  isPro: boolean;
  token: string | null;
  shareUrl: string | null;
};

function gradeLabelFor(grade: DashboardGradeId): string {
  if (grade === "10th") return "Class 10 (Matric Part II)";
  if (grade === "11th") return "Class 11 (FSc Part I)";
  if (grade === "12th") return "Class 12 (FSc Part II)";
  return "Class 9 (Matric Part I)";
}

export default function DashboardClient() {
  const [ready, setReady] = useState(false);
  const [roleBusy, setRoleBusy] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [share, setShare] = useState<SharePayload | null>(null);
  const [live, setLive] = useState<DashboardSnapshot | null>(null);
  const [sampleView, setSampleView] = useState(false);
  const [grade, setGrade] = useState<DashboardGradeId>("9th");
  const [board, setBoard] = useState<DashboardBoardId>("punjab");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState<"paddle" | "safepay" | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [assignmentBanner, setAssignmentBanner] = useState<string | null>(null);

  const signedIn = Boolean(session?.user);
  const role = signedIn ? session?.user?.role ?? null : "student";
  const isPro = Boolean(session?.entitlements?.isPaid || share?.isPro);
  const snapshot = useMemo(() => (sampleView || !signedIn)
    ? {
        ...DEMO_DASHBOARD,
        grade,
        board,
        gradeLabel: gradeLabelFor(grade),
        boardLabel: board === "fbise" ? "Federal Board (FBISE)" : "Punjab Boards (BISE)",
      }
    : live, [sampleView, signedIn, live, grade, board]);

  const refreshLive = (nameFallback?: string) => {
    const next = buildLiveDashboard({
      signedIn: Boolean(session?.user),
      displayNameFallback: nameFallback || session?.user?.name,
    });
    setLive(next);
    setGrade(next.grade);
    setBoard(next.board);
    return next;
  };

  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      const assignmentCode = new URLSearchParams(window.location.search).get("assignment");
      if (assignmentCode) {
        setAssignmentBanner(`Assignment code ${assignmentCode} is ready. Open Board Test Session using the original assignment link.`);
      }

      try {
        const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
        if (!sessionRes.ok) throw new Error("Session unavailable");
        const sessionJson = (await sessionRes.json()) as SessionPayload;
        if (cancelled) return;
        setSession(sessionJson);

        if (!sessionJson.user) {
          setSampleView(true);
          setGrade(DEMO_DASHBOARD.grade);
          setBoard(DEMO_DASHBOARD.board);
          return;
        }
        if (sessionJson.user.role !== "student") return;
        const liveSnapshot = buildLiveDashboard({ signedIn: true, displayNameFallback: sessionJson.user.name });
        setLive(liveSnapshot);
        const showSample = readSampleViewPreference() ?? false;
        setSampleView(showSample);
        setGrade(showSample ? DEMO_DASHBOARD.grade : liveSnapshot.grade);
        setBoard(showSample ? DEMO_DASHBOARD.board : liveSnapshot.board);
        const shareRes = await fetch("/api/parent-report", { cache: "no-store" }).catch(() => null);
        if (shareRes?.ok) {
          const shareJson = (await shareRes.json()) as SharePayload;
          if (!cancelled) setShare(shareJson);
        }
      } catch {
        if (!cancelled) setSessionError(true);
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const parentSnapshot = useMemo(() => {
    if (!ready || !signedIn || role !== "student" || !snapshot || sampleView) return null;
    try {
      return buildLocalParentSnapshot(snapshot.displayName || "Student");
    } catch {
      return null;
    }
  }, [ready, snapshot, sampleView, signedIn, role]);

  const startCheckout = async (provider: "paddle" | "safepay") => {
    setError(null);
    setUpgrading(provider);
    try {
      if (!signedIn) {
        window.location.href = `/login?redirect=${encodeURIComponent("/dashboard")}`;
        return;
      }
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "pro_monthly", provider }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.checkoutUrl) {
        throw new Error(data?.error || "Unable to start checkout.");
      }
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setUpgrading(null);
    }
  };

  const saveBoardClass = (nextGrade: DashboardGradeId, nextBoard: DashboardBoardId) => {
    setGrade(nextGrade);
    setBoard(nextBoard);
    if (!signedIn || sampleView) return;
    persistBoardClass(nextGrade, nextBoard);
    if (!sampleView) refreshLive(session?.user?.name);
  };

  const toggleSample = () => {
    if (!signedIn) return;
    const next = !sampleView;
    setSampleView(next);
    writeSampleView(next);
    if (next) {
      setGrade(DEMO_DASHBOARD.grade);
      setBoard(DEMO_DASHBOARD.board);
    } else {
      refreshLive(session?.user?.name);
    }
  };

  const generateParentLink = async () => {
    if (!signedIn || role !== "student" || sampleView || !isPro || !parentSnapshot) return;
    setShareBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/parent-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: share?.shareUrl ? "regenerate" : "generate", snapshot: parentSnapshot }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to create the parent link.");
      setShare({
        configured: true,
        isPro: true,
        token: json.token ?? null,
        shareUrl: json.shareUrl ?? null,
      });
      setMessage("Parent read-only link is ready.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create the parent link.");
    } finally {
      setShareBusy(false);
    }
  };

  const copyParentLink = async () => {
    if (!share?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(share.shareUrl);
      setMessage("Parent link copied.");
    } catch {
      setError("Copy failed. Select the link and copy it manually.");
    }
  };

  const chooseRole = async (next: DashboardRole) => {
    setRoleBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/role", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: next }),
      });
      const result = await res.json();
      if ((res.ok || res.status === 409) && isDashboardRole(result.role)) {
        window.dispatchEvent(new Event("aiml_auth_changed"));
        window.location.reload();
      } else {
        throw new Error(result.error || "Unable to save role.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save role.");
    } finally {
      setRoleBusy(false);
    }
  };

  if (!ready) return <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f9fb] text-slate-600 dark:bg-[#0b1118] dark:text-slate-300"><span className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" role="status" aria-label="Loading dashboard" /></div>;
  if (sessionError || session?.user?.roleUnavailable) return <div className="min-h-[60vh] bg-[#f7f9fb] px-6 py-16 text-slate-900 dark:bg-[#0b1118] dark:text-slate-100"><div className="mx-auto max-w-xl"><h1 className="text-2xl font-bold">Workspace temporarily unavailable</h1><p className="mt-3 text-slate-600 dark:text-slate-400">Your account details could not be verified. No role has been changed.</p><button onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-[#00D2B4] px-4 py-2 font-bold text-slate-950">Try again</button></div></div>;
  if (signedIn && !role) return <div className="min-h-[calc(100vh-4rem)] bg-[#f7f9fb] text-slate-900 dark:bg-[#0b1118] dark:text-white"><RolePicker onChoose={chooseRole} busy={roleBusy} error={error} /></div>;
  if (!role) return null;

  const whatsappLink = parentSnapshot ? whatsappHref(parentSnapshot, isPro ? share?.shareUrl : null) : null;

  return (
    <DashboardShell role={role} guest={!signedIn} name={session?.user?.name}>
      <div className="flex flex-col gap-6">
        {!signedIn && <section className="flex flex-col gap-3 rounded-2xl border border-teal-500/30 bg-teal-50 dark:bg-teal-950/35 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-[#00D2B4]">Free preview · sample data</p><p className="mt-1 text-sm text-slate-700 dark:text-slate-200">Explore the student workspace. Create an account to choose your permanent role.</p></div><Link href="/login?tab=signup&redirect=/dashboard" className="shrink-0 rounded-xl bg-[#00D2B4] px-4 py-2.5 text-center text-sm font-black text-slate-950">Create free account</Link></section>}
        {error ? <p className="text-sm font-semibold text-rose-700">{error}</p> : null}
        {message ? <p className="text-sm font-semibold text-[#0F766E] dark:text-[#00D2B4]">{message}</p> : null}

        {role === "student" && snapshot ? (
          <StudentDashboardView
            snapshot={snapshot}
            grade={grade}
            board={board}
            sampleView={sampleView}
            signedIn={signedIn}
            isPro={isPro}
            locked={!isPro}
            shareUrl={isPro && !sampleView ? share?.shareUrl ?? null : null}
            shareBusy={shareBusy}
            upgrading={upgrading}
            assignmentBanner={assignmentBanner}
            onToggleSample={toggleSample}
            onBoardClass={saveBoardClass}
            onUpgrade={startCheckout}
            onGenerateShare={() => void generateParentLink()}
            onCopyShare={() => void copyParentLink()}
            whatsappLink={whatsappLink}
          />
        ) : null}

        {role === "parent" ? <ParentDashboardView /> : null}
        {role === "teacher" && session?.user ? <TeacherDashboardView userId={session.user.id} /> : null}
      </div>
    </DashboardShell>
  );
}
