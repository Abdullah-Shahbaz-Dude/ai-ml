"use client";

import type { DashboardSnapshot } from "@/lib/dashboard/types";

function readinessLabel(percent: number | null): { label: string; tone: string } {
  if (percent === null) return { label: "Not enough viva evidence yet", tone: "bg-slate-100 text-slate-600" };
  if (percent >= 75) return { label: "Exam-ready", tone: "bg-emerald-50 text-emerald-800" };
  if (percent >= 50) return { label: "Developing", tone: "bg-amber-50 text-amber-800" };
  return { label: "Needs practice", tone: "bg-rose-50 text-rose-800" };
}

export default function ParentDashboardView({
  snapshot,
  sampleView,
  shareUrl,
  whatsappLink,
}: {
  snapshot: DashboardSnapshot;
  sampleView: boolean;
  shareUrl: string | null;
  whatsappLink: string | null;
}) {
  const studyMinutes = sampleView ? 220 : snapshot.analytics.focusMinutesToday + snapshot.parentPreview.activeDays * 25;
  const vivaPercent = snapshot.parentPreview.vivaReadinessPercent;
  const viva = {
    label: snapshot.parentPreview.vivaReadinessLabel || readinessLabel(vivaPercent).label,
    tone: readinessLabel(vivaPercent).tone,
  };
  const weak = snapshot.weakTopics.slice(0, 3);
  const mocks = snapshot.mockHistory.filter((item) => item.kind !== "drill").slice(0, 4);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">Parent view · read only</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Weekly report card</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          A calm snapshot of {snapshot.displayName}’s board week. Nothing on this screen can be edited or deleted.
        </p>
      </div>

      {sampleView ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Sample student data is on, so this parent card is a demo. Switch to Student and turn sample view off to follow the real device progress.
        </p>
      ) : null}

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">{snapshot.gradeLabel} · {snapshot.boardLabel}</p>
            <h2 className="text-2xl font-black">{snapshot.displayName}</h2>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-[#0F766E]">This week</span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-neutral-900">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Study time this week</p>
            <p className="mt-1 text-3xl font-black">{Math.floor(studyMinutes / 60)}h {studyMinutes % 60}m</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-neutral-900">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Streak consistency</p>
            <p className="mt-1 text-3xl font-black">{snapshot.streakDays} days</p>
            <p className="mt-1 text-xs text-slate-500">{snapshot.parentPreview.activeDays}/7 active days</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-neutral-900">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mock average</p>
            <p className="mt-1 text-3xl font-black">
              {snapshot.analytics.mockAveragePercent === null ? "—" : `${snapshot.analytics.mockAveragePercent}%`}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-neutral-900">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Viva readiness</p>
            <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-black ${viva.tone}`}>{viva.label}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm font-black">Board Test Session mock scores</p>
          <div className="mt-3 space-y-2">
            {mocks.length === 0 ? (
              <p className="text-sm text-slate-500">No mock scores recorded yet this week.</p>
            ) : (
              mocks.map((attempt) => (
                <div key={attempt.id} className="rounded-2xl bg-slate-50 p-3 dark:bg-neutral-900">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{attempt.title}</p>
                    <p className="shrink-0 text-sm font-black">{attempt.percentage}%</p>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800">
                    <div className="h-full rounded-full bg-[#00D2B4]" style={{ width: `${attempt.percentage}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm font-black">Top chapters to review</p>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {weak.map((topic) => (
              <div key={topic.id} className="rounded-2xl border border-slate-200 p-4 dark:border-neutral-800">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{topic.subject}</p>
                <p className="mt-1 font-black">{topic.topic}</p>
                <p className="mt-1 text-xs text-slate-500">{topic.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{snapshot.parentPreview.friendlyNote}</p>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">Share with family</p>
        <h2 className="mt-1 text-xl font-black">WhatsApp summary and read-only link</h2>
        {shareUrl ? (
          <p className="mt-3 break-all rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold dark:bg-neutral-900">{shareUrl}</p>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            A live parent link appears here after the student generates it from the Pro student view or `/parent-report`.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {whatsappLink ? (
            <a href={whatsappLink} target="_blank" rel="noreferrer" className="rounded-xl bg-[#128C7E] px-4 py-2 text-sm font-bold text-white">
              Share weekly summary on WhatsApp
            </a>
          ) : null}
          {shareUrl ? (
            <a href={shareUrl} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold dark:border-neutral-700">
              Open read-only parent link
            </a>
          ) : null}
        </div>
      </section>
    </div>
  );
}
