"use client";

import { useEffect, useMemo, useState } from "react";
import { buildLocalParentSnapshot } from "@/lib/parent-report/buildSnapshot";
import { whatsappHref } from "@/components/parent-report/ParentReportActions";
import ParentDashboardView from "@/components/dashboard/ParentDashboardView";
import RoleSwitcher from "@/components/dashboard/RoleSwitcher";
import StudentDashboardView from "@/components/dashboard/StudentDashboardView";
import TeacherDashboardView from "@/components/dashboard/TeacherDashboardView";
import { buildLiveDashboard } from "@/lib/dashboard/aggregate";
import { DEMO_DASHBOARD } from "@/lib/dashboard/demo";
import { readDashboardRole, writeDashboardRole, type DashboardRole } from "@/lib/dashboard/roles";
import {
  persistBoardClass,
  readSampleViewPreference,
  writeSampleView,
} from "@/lib/dashboard/storage";
import { findAssignment } from "@/lib/dashboard/teacherStore";
import type { DashboardBoardId, DashboardGradeId, DashboardSnapshot } from "@/lib/dashboard/types";
import type { ParentReportSnapshot } from "@/lib/parent-report/types";
import { getKarachiWeekRange } from "@/lib/parent-report/progressStore";

function parentSnapshotFromDashboard(snapshot: DashboardSnapshot): ParentReportSnapshot {
  const { weekStart, weekEnd } = getKarachiWeekRange();
  return {
    displayName: snapshot.displayName,
    gradeLabel: snapshot.gradeLabel,
    boardLabel: snapshot.boardLabel,
    weekStart,
    weekEnd,
    summary: {
      activeDays: snapshot.parentPreview.activeDays,
      streakDays: snapshot.streakDays,
      lessonsCompleted: snapshot.parentPreview.lessonsCompleted,
      chaptersCompleted: snapshot.parentPreview.lessonsCompleted,
      lessonsStudiedThisWeek: snapshot.analytics.academyVisits,
      quizAttempts: snapshot.analytics.quizAttempts,
      quizAveragePercent: snapshot.analytics.quizAveragePercent,
      mockAttempts: snapshot.analytics.mockAttempts,
      mockAveragePercent: snapshot.analytics.mockAveragePercent,
      overallAveragePercent: snapshot.parentPreview.overallAveragePercent,
      practicalViva: {
        readinessLabel: snapshot.parentPreview.vivaReadinessLabel,
        readinessPercent: snapshot.parentPreview.vivaReadinessPercent,
        scienceLessonsStudied: snapshot.analytics.academyVisits,
        applicationAccuracy: snapshot.analytics.mockAveragePercent,
        summary: snapshot.parentPreview.friendlyNote,
        nextSteps: snapshot.weakTopics.slice(0, 3).map((topic) => topic.reason),
      },
      weakTopics: snapshot.weakTopics.slice(0, 3).map((topic) => ({
        topic: topic.topic,
        subject: topic.subject,
        reason: topic.reason,
        nextStep: `Practise ${topic.topic} for 10 minutes.`,
      })),
      friendlyNote: snapshot.parentPreview.friendlyNote,
    },
  };
}

type SessionPayload = {
  user: { id: string; email: string | null; name: string } | null;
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
  const [role, setRole] = useState<DashboardRole>("student");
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
  const isPro = Boolean(session?.entitlements?.isPaid || share?.isPro);
  const snapshot = sampleView
    ? {
        ...DEMO_DASHBOARD,
        grade,
        board,
        gradeLabel: gradeLabelFor(grade),
        boardLabel: board === "fbise" ? "Federal Board (FBISE)" : "Punjab Boards (BISE)",
      }
    : live;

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
      setRole(readDashboardRole());
      const assignmentCode = new URLSearchParams(window.location.search).get("assignment");
      const assignment = findAssignment(assignmentCode);
      if (assignment) {
        setAssignmentBanner(
          `Teacher assignment ${assignment.code}: ${assignment.chapter} is due ${assignment.dueDate}. Open Board Test Session to start.`,
        );
      } else if (assignmentCode) {
        setAssignmentBanner(`Assignment code ${assignmentCode} is ready. Open Board Test Session to begin.`);
      }

      try {
        const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
        const sessionJson = (await sessionRes.json()) as SessionPayload;
        if (cancelled) return;
        setSession(sessionJson);

        const liveSnapshot = buildLiveDashboard({
          signedIn: Boolean(sessionJson.user),
          displayNameFallback: sessionJson.user?.name,
        });
        setLive(liveSnapshot);
        setGrade(liveSnapshot.grade);
        setBoard(liveSnapshot.board);

        const storedSample = readSampleViewPreference();
        const showSample = storedSample ?? !sessionJson.user;
        setSampleView(showSample);
        if (showSample) {
          setGrade(DEMO_DASHBOARD.grade);
          setBoard(DEMO_DASHBOARD.board);
        }

        if (sessionJson.user) {
          const shareRes = await fetch("/api/parent-report", { cache: "no-store" });
          if (shareRes.ok) {
            const shareJson = (await shareRes.json()) as SharePayload;
            if (!cancelled) setShare(shareJson);
          }
        }
      } catch {
        if (!cancelled) {
          const liveSnapshot = buildLiveDashboard({ signedIn: false });
          setLive(liveSnapshot);
          const showSample = readSampleViewPreference() ?? true;
          setSampleView(showSample);
          if (showSample) {
            setGrade(DEMO_DASHBOARD.grade);
            setBoard(DEMO_DASHBOARD.board);
          }
        }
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
    if (!ready || !snapshot) return null;
    try {
      if (sampleView) return parentSnapshotFromDashboard(snapshot);
      return buildLocalParentSnapshot(snapshot.displayName || "Student");
    } catch {
      return null;
    }
  }, [ready, snapshot, sampleView, live]);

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
    persistBoardClass(nextGrade, nextBoard);
    if (!sampleView) refreshLive(session?.user?.name);
  };

  const toggleSample = () => {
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
    if (!isPro || !parentSnapshot) return;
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

  const changeRole = (next: DashboardRole) => {
    setRole(next);
    writeDashboardRole(next);
  };

  if (!ready || !snapshot) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#f7f9fb] dark:bg-black">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#00D2B4] border-t-transparent" />
      </div>
    );
  }

  const whatsappLink = parentSnapshot ? whatsappHref(parentSnapshot, isPro ? share?.shareUrl : null) : null;

  return (
    <div className="w-full bg-[#f7f9fb] pb-24 text-[#0F172A] dark:bg-black dark:text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <RoleSwitcher role={role} onChange={changeRole} />
        {error ? <p className="text-sm font-semibold text-rose-700">{error}</p> : null}
        {message ? <p className="text-sm font-semibold text-[#0F766E] dark:text-[#00D2B4]">{message}</p> : null}

        {role === "student" ? (
          <StudentDashboardView
            snapshot={snapshot}
            grade={grade}
            board={board}
            sampleView={sampleView}
            signedIn={signedIn}
            isPro={isPro}
            locked={!isPro}
            shareUrl={isPro ? share?.shareUrl ?? null : null}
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

        {role === "parent" ? (
          <ParentDashboardView
            snapshot={snapshot}
            sampleView={sampleView}
            shareUrl={share?.shareUrl ?? null}
            whatsappLink={whatsappLink}
          />
        ) : null}

        {role === "teacher" ? <TeacherDashboardView /> : null}
      </div>
    </div>
  );
}
