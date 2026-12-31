"use client";

import Link from "next/link";
import { FlaskConical, Calculator, Monitor, LockKeyhole, ArrowRight } from "lucide-react";
import { dashboardToolHref } from "@/lib/dashboard/toolRoutes";
import { useStudentSection } from "./DashboardShell";
import StudyToolDirectory from "./StudyToolDirectory";
import type { ReactNode } from "react";
import type { DashboardBoardId, DashboardGradeId, DashboardSnapshot } from "@/lib/dashboard/types";

function pillTone(subject: string): string {
  const key = subject.toLowerCase();
  if (key.includes("math")) return "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-200";
  if (key.includes("phys")) return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200";
  if (key.includes("chem")) return "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/40 dark:text-teal-200";
  if (key.includes("bio")) return "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200";
  return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-neutral-900 dark:text-slate-300";
}

const STUDY_SUBJECTS = [
  { slug: "physics", title: "Physics", icon: FlaskConical, description: "Concepts, numericals, and solved exercises." },
  { slug: "math", title: "Mathematics", icon: Calculator, description: "Lessons, worked examples, and practice problems." },
  { slug: "computer", title: "Computer Science", icon: Monitor, description: "Fundamentals, theory, and practice questions." },
] as const;

function StudentSubjectTiles({ grade }: { grade: DashboardGradeId }) {
  return (
    <section aria-label="My subjects">
      <h2 className="text-lg font-black">My subjects</h2>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {STUDY_SUBJECTS.map(subject => {
          const Icon = subject.icon;
          return (
            <Link
              key={subject.slug}
              href={`/academy/${grade}/${subject.slug}`}
              prefetch={false}
              className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#00D2B4] focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:border-neutral-800 dark:bg-[#0d0d0d]"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-[#0F172A] transition-colors group-hover:bg-[#0F172A] group-hover:text-[#00D2B4] dark:bg-[#161616] dark:text-white">
                <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
              </div>
              <h3 className="text-lg font-black tracking-tight">{subject.title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-400">{subject.description}</p>
              <span className="mt-4 text-sm font-bold text-teal-700 dark:text-[#00D2B4]">Open subject <span aria-hidden="true">→</span></span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function milestoneLabel(streak: number): string {
  if (streak >= 14) return "14-day milestone";
  if (streak >= 7) return "Week warrior";
  if (streak >= 3) return "On a roll";
  if (streak >= 1) return "Streak started";
  return "Start today’s streak";
}

function GoalRing({ percent, minutes, goal }: { percent: number; minutes: number; goal: number }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, percent)) / 100) * circumference;
  return (
    <div className="relative h-[104px] w-[104px] shrink-0">
      <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
        <circle cx="52" cy="52" r={radius} fill="none" stroke="currentColor" className="text-slate-200 dark:text-neutral-800" strokeWidth="9" />
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke="#00D2B4"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-base font-black">{minutes}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">/{goal} min</span>
      </div>
    </div>
  );
}

function ProGate({
  locked,
  title,
  children,
  onUpgrade,
  upgrading,
  parentReport = false,
}: {
  locked: boolean;
  title: string;
  children: ReactNode;
  onUpgrade: (provider: "paddle" | "safepay") => void;
  upgrading: "paddle" | "safepay" | null;
  parentReport?: boolean;
}) {
  if (!locked) return <>{children}</>;
  if (parentReport) return (
    <div className="relative grid overflow-hidden rounded-xl border border-slate-200 dark:border-neutral-800">
      <div className="col-start-1 row-start-1 pointer-events-none select-none blur-[7px] saturate-50" aria-hidden="true" inert>
        {children}
      </div>
      <div className="col-start-1 row-start-1 z-10 flex items-center justify-center bg-white/70 p-3 sm:p-6 dark:bg-black/70">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0F172A] dark:bg-neutral-800 dark:text-white"><LockKeyhole size={20} aria-hidden="true" /></span>
            <div>
              <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">AI Tutor Pro</p>
              <h3 className="mt-0.5 text-lg font-black leading-tight text-[#0F172A] dark:text-white">{title}</h3>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">Unlock detailed score history, full analytics, and the live parent share link. Safepay for Pakistan, Paddle for international cards.</p>
          <button type="button" disabled={upgrading !== null} onClick={() => onUpgrade("safepay")} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-black text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:opacity-60 dark:bg-[#00D2B4] dark:text-[#0F172A]">
            {upgrading === "safepay" ? "Starting Safepay…" : "Upgrade with Safepay"} <ArrowRight size={16} aria-hidden="true" />
          </button>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-neutral-800">
            <button type="button" disabled={upgrading !== null} onClick={() => onUpgrade("paddle")} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold focus-visible:outline-2 focus-visible:outline-[#00D2B4] disabled:opacity-60 dark:border-neutral-700">
              {upgrading === "paddle" ? "Starting Paddle…" : "Upgrade with Paddle"}
            </button>
            <Link href="/pricing" className="text-xs font-bold text-[#0F766E] hover:underline dark:text-[#00D2B4]">Compare Free and Pro</Link>
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <div className="relative overflow-hidden rounded-xl">
      <div className="pointer-events-none select-none blur-[7px] saturate-50" aria-hidden="true">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/70 p-4 dark:bg-black/70">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 text-center shadow-lg dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">AI Tutor Pro</p>
          <h3 className="mt-1 text-lg font-black">{title}</h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Unlock detailed score history, full analytics, and the live parent share link. Safepay for Pakistan, Paddle for international cards.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={upgrading !== null}
              onClick={() => onUpgrade("safepay")}
              className="rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-black text-white disabled:opacity-60 dark:bg-[#00D2B4] dark:text-[#0F172A]"
            >
              {upgrading === "safepay" ? "Starting Safepay…" : "Upgrade with Safepay"}
            </button>
            <button
              type="button"
              disabled={upgrading !== null}
              onClick={() => onUpgrade("paddle")}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold disabled:opacity-60 dark:border-neutral-700"
            >
              {upgrading === "paddle" ? "Starting Paddle…" : "Upgrade with Paddle"}
            </button>
            <Link href="/pricing" className="text-xs font-bold text-[#0F766E] hover:underline dark:text-[#00D2B4]">
              Compare Free and Pro
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboardView({
  snapshot,
  grade,
  board,
  sampleView = false,
  signedIn,
  isPro,
  locked,
  shareUrl,
  shareBusy,
  upgrading,
  assignmentBanner,
  onUpgrade,
  onGenerateShare,
  onCopyShare,
  whatsappLink,
}: {
  snapshot: DashboardSnapshot;
  grade: DashboardGradeId;
  board: DashboardBoardId;
  sampleView?: boolean;
  signedIn: boolean;
  isPro: boolean;
  locked: boolean;
  shareUrl: string | null;
  shareBusy: boolean;
  upgrading: "paddle" | "safepay" | null;
  assignmentBanner: string | null;
  onUpgrade: (provider: "paddle" | "safepay") => void;
  onGenerateShare: () => void;
  onCopyShare: () => void;
  whatsappLink: string | null;
}) {
  const { section, setSection, settingsHref } = useStudentSection();
  if (section === "tools") return <StudyToolDirectory tools={sampleView ? snapshot.tools.map(tool=>({...tool,metric:null})) : snapshot.tools} scope={{grade,board}} signedIn={signedIn} />;
  const titles = {progress:"My progress",parent:"Parent report",overview:"Overview"};
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">Student launchpad</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
            {section !== "overview" ? titles[section] : snapshot.displayName === "Student" ? "Today’s board prep" : `${snapshot.displayName}’s board prep`}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{snapshot.gradeLabel} · {snapshot.boardLabel} <Link href={settingsHref} className="ml-2 font-bold text-teal-700 dark:text-[#00D2B4]">Change class</Link></p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {section === "overview" && <button type="button" onClick={() => setSection("progress")} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-teal-700 hover:border-teal-500 focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:border-neutral-800 dark:text-[#00D2B4]">View my progress →</button>}
          {!signedIn ? (
            <Link href="/login?redirect=/dashboard" className="rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-bold text-white">
              Sign in
            </Link>
          ) : null}
          {!isPro ? (
            <Link href="/pricing" className="rounded-xl bg-[#00D2B4] px-3 py-2 text-xs font-black text-slate-950">
              Upgrade to Pro
            </Link>
          ) : (
            <span className="rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-black text-white">Pro unlocked</span>
          )}
        </div>
      </div>

      {signedIn && !sampleView && <p className="text-xs text-slate-500 dark:text-slate-400">Study progress comes from this browser, not a synced account. On shared devices, verify the records before sharing a parent report.</p>}
      {assignmentBanner ? (
        <p className="rounded-xl border border-slate-200 border-l-4 border-l-[#00D2B4] bg-white px-4 py-3 text-sm font-semibold text-slate-900 dark:border-neutral-800 dark:border-l-[#00D2B4] dark:bg-[#0d0d0d] dark:text-white">
          {assignmentBanner}
        </p>
      ) : null}
      {section === "overview" && <>
        <StudentSubjectTiles grade={grade} />
        <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#00D2B4]/40 bg-[#0F172A] p-6 text-white lg:col-span-7">
          <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-[#00D2B4]">
            Today’s next best action · {snapshot.nextAction.minutes} min
          </p>
          <h2 className="mt-3 text-3xl font-black leading-tight">{snapshot.nextAction.title}</h2>
          <p className="mt-3 max-w-xl text-sm text-slate-300">{snapshot.nextAction.detail}</p>
          <Link href={dashboardToolHref(snapshot.nextAction.href, signedIn, {grade,board})} className="mt-5 inline-flex rounded-xl bg-[#00D2B4] px-5 py-2.5 text-sm font-black text-slate-950">
            {snapshot.nextAction.cta}
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d] lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Study streak & daily target</p>
            <span className="rounded-md bg-[#00D2B4] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#0F172A]">
              {milestoneLabel(snapshot.streakDays)}
            </span>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <GoalRing percent={snapshot.goalPercent} minutes={snapshot.todayMinutes} goal={snapshot.dailyGoalMinutes} />
            <div>
              <p className="text-4xl font-black">{snapshot.streakDays}</p>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">day{snapshot.streakDays === 1 ? "" : "s"} in a row</p>
              <div className="mt-3 h-2 w-40 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                <div className="h-full rounded-full bg-[#00D2B4]" style={{ width: `${snapshot.goalPercent}%` }} />
              </div>
              <p className="mt-2 text-xs text-slate-500">{snapshot.goalPercent}% of today’s target</p>
            </div>
          </div>
        </div>
      </div>

      <section aria-label="Quick study tools">
        <div className="flex items-center justify-between"><h2 className="text-lg font-black">Quick tools</h2><button type="button" onClick={() => setSection("tools")} className="text-sm font-bold text-teal-700 dark:text-[#00D2B4]">See all tools →</button></div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {snapshot.tools.filter(tool => ["ai-tutor","test-session","focus","mistakes"].includes(tool.id)).map(tool => <Link key={tool.id} href={dashboardToolHref(tool.href, signedIn, {grade,board})} className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold transition hover:border-teal-500 dark:border-neutral-800 dark:bg-[#0d0d0d]">{tool.title} ↗</Link>)}
        </div>
      </section>
      </>}
      {section === "progress" &&       <section aria-label="Weekly activity and study stats" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Lessons completed", snapshot.analytics.lessonsCompleted.toString()],
          ["Quiz average", snapshot.analytics.quizAveragePercent === null ? "—" : snapshot.analytics.quizAveragePercent + "%"],
          ["Mock average", snapshot.analytics.mockAveragePercent === null ? "—" : snapshot.analytics.mockAveragePercent + "%"],
          ["Focus today", snapshot.todayMinutes + " min"],
        ].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d] p-4"><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p><p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{value}</p></div>)}
        <div className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d] p-5 sm:col-span-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Study activity · this week</p>
          <div className="mt-4 grid grid-cols-7 gap-2">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => <div key={day} className="flex flex-col items-center gap-2"><span className={`h-8 w-full rounded-md border border-slate-200 dark:border-neutral-800 ${snapshot.weeklyActivity[index] ? "bg-[#00D2B4]" : "bg-slate-100 dark:bg-neutral-800"}`} aria-label={day + (snapshot.weeklyActivity[index] ? " active" : " no activity")} title={day + (snapshot.weeklyActivity[index] ? " active" : " no activity")}/><span className="text-[10px] text-slate-500 dark:text-slate-400">{day}</span></div>)}</div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{snapshot.weeklyActivity.filter(Boolean).length}/7 active days • {sampleView ? "sample" : "this device"}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d] p-5 sm:col-span-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Recent accuracy trend</p>
          {snapshot.accuracyTrend.length ? <div className="mt-3 flex h-20 items-end gap-2">{snapshot.accuracyTrend.map((score, index) => <div key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><span className="text-[10px] text-slate-600 dark:text-slate-300">{score}%</span><div className="w-full rounded-t-md bg-[#00D2B4]" style={{height: Math.max(2, Math.min(100, score)) + "%"}} /></div>)}</div> : <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">Complete a test or drill to start your trend.</p>}
        </div>
      </section>}
      {section === "progress" && <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Weak topics radar</p>
        <h2 className="mt-1 text-xl font-black">Chapters to review</h2>
        {!snapshot.weakTopics.length && <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600 dark:border-neutral-800 dark:text-slate-400">No weak-topic evidence yet. Complete a test or drill to get personalized suggestions. <Link href="/academy/exam-prep" className="font-bold text-teal-700 dark:text-[#00D2B4]">Open practice quizzes →</Link></div>}
        <div className="mt-4 flex flex-wrap gap-2">
          {snapshot.weakTopics.map((topic) => (
            <Link
              key={topic.id}
              href={dashboardToolHref(topic.practiceHref, signedIn, {grade,board})}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${pillTone(topic.subject)}`}
            >
              {topic.subject}: {topic.topic}
            </Link>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {snapshot.weakTopics.map((topic) => (
            <div key={`${topic.id}-card`} className="rounded-xl border border-slate-200 p-4 dark:border-neutral-800">
              <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${pillTone(topic.subject)}`}>
                {topic.subject}
              </span>
              <p className="mt-2 font-black">{topic.topic}</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{topic.reason}</p>
              <Link href={dashboardToolHref(topic.practiceHref, signedIn, {grade,board})} className="mt-3 inline-flex text-xs font-bold text-[#0F766E] dark:text-[#00D2B4]">
                Practise this chapter →
              </Link>
            </div>
          ))}
        </div>
      </section>}

      {section === "progress" && <><ProGate locked={locked} title="Projected score and full analytics" onUpgrade={onUpgrade} upgrading={upgrading}>
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Cross-feature analytics</p>
          <h2 className="mt-1 text-xl font-black">{snapshot.projectedLabel}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["AI Tutor chats", String(snapshot.analytics.tutorSessions)],
              ["Photo doubts", String(snapshot.analytics.photoDoubtAttempts)],
              ["Quiz average", snapshot.analytics.quizAveragePercent === null ? "—" : `${snapshot.analytics.quizAveragePercent}%`],
              ["Mock average", snapshot.analytics.mockAveragePercent === null ? "—" : `${snapshot.analytics.mockAveragePercent}%`],
              ["Lessons completed", String(snapshot.analytics.lessonsCompleted)],
              ["Focus today", `${snapshot.analytics.focusMinutesToday} min`],
              ["Active days", `${snapshot.analytics.activeDaysThisWeek}/7`],
              ["Practicals", snapshot.analytics.practicalHint],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-slate-50 p-4 dark:bg-neutral-900">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
                <p className="mt-1 text-lg font-black">{value}</p>
              </div>
            ))}
          </div>
        </section>
      </ProGate>

      <ProGate locked={locked} title="Detailed attempt and mock history" onUpgrade={onUpgrade} upgrading={upgrading}>
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Recent mock sessions</p>
              <h2 className="mt-1 text-xl font-black">Accuracy trend and latest papers</h2>
            </div>
            <Link href={dashboardToolHref("/test-session", signedIn, {grade,board})} className="inline-flex rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white">
              Launch next timed mock
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-neutral-800">
            {snapshot.mockHistory.length === 0 ? (
              <p className="py-3 text-sm text-slate-500">No drill or mock history is saved on this device yet.</p>
            ) : (
              snapshot.mockHistory.map((attempt) => (
                <div key={attempt.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-bold">{attempt.title}</p>
                    <p className="text-xs text-slate-500">{attempt.kind}</p>
                  </div>
                  <p className="text-lg font-black">{attempt.percentage}%</p>
                </div>
              ))
            )}
          </div>
        </section>
      </ProGate></>}

      {section === "parent" && <ProGate locked={locked} title="Parent Weekly Progress Report link" parentReport onUpgrade={onUpgrade} upgrading={upgrading}>
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]">
          <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Parent read-only link</p>
          <h2 className="mt-1 text-xl font-black">Share this week’s card</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{snapshot.parentPreview.friendlyNote}</p>
          {shareUrl ? <p className="mt-4 break-all rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold dark:bg-neutral-900">{shareUrl}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={dashboardToolHref("/parent-report", true, {grade,board})} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-neutral-700">
              Open parent report
            </Link>
            {isPro && signedIn && !sampleView ? (
              <button type="button" disabled={shareBusy} onClick={onGenerateShare} className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                {shareBusy ? "Working…" : shareUrl ? "Regenerate link" : "Generate link"}
              </button>
            ) : null}
            {shareUrl ? (
              <button type="button" onClick={onCopyShare} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-neutral-700">
                Copy link
              </button>
            ) : null}
            {whatsappLink ? (
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="rounded-xl bg-[#128C7E] px-4 py-2 text-sm font-bold text-white">
                Share on WhatsApp
              </a>
            ) : null}
          </div>
        </section>
      </ProGate>}
    </div>
  );
}
