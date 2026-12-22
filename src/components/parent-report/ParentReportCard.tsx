"use client";

import type { ParentReportSnapshot } from "@/lib/parent-report/types";

function formatWeek(start: string, end: string): string {
  if (!start || !end) return "This week";
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
  const from = new Date(`${start}T12:00:00`);
  const to = new Date(`${end}T12:00:00`);
  return `${from.toLocaleDateString("en-PK", opts)} – ${to.toLocaleDateString("en-PK", opts)}`;
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black text-[#0F172A]">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export default function ParentReportCard({
  snapshot,
  preview = false,
}: {
  snapshot: ParentReportSnapshot;
  preview?: boolean;
}) {
  const { summary } = snapshot;
  const quizLabel =
    summary.overallAveragePercent === null ? "No quiz yet" : `${summary.overallAveragePercent}%`;

  return (
    <article
      id="parent-report-card"
      className="parent-report-card overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <header className="bg-[#0F172A] px-5 py-6 text-white sm:px-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00D2B4]">
          Theory of Intelligence · Weekly parent report
        </p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">{snapshot.displayName}</h1>
        <p className="mt-2 text-sm text-slate-300">
          {snapshot.gradeLabel} · {snapshot.boardLabel}
        </p>
        <p className="mt-1 text-sm text-slate-400">{formatWeek(snapshot.weekStart, snapshot.weekEnd)}</p>
        {preview ? (
          <p className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00D2B4]">
            Student preview
          </p>
        ) : (
          <p className="mt-3 text-xs text-slate-400">Read-only summary for parents. No private account details.</p>
        )}
      </header>

      <div className="space-y-6 px-5 py-6 sm:px-8">
        <p className="rounded-2xl bg-teal-50 px-4 py-3 text-sm leading-relaxed text-teal-950">
          {summary.friendlyNote}
        </p>

        <section>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">Study consistency</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Active days" value={`${summary.activeDays}/7`} hint="Days with academy study" />
            <Stat label="Streak" value={`${summary.streakDays} day${summary.streakDays === 1 ? "" : "s"}`} />
            <Stat label="Lessons" value={String(summary.lessonsCompleted)} hint="Completed this week" />
            <Stat label="Chapters" value={String(summary.chaptersCompleted)} />
          </div>
        </section>

        <section>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">Quiz & mock exams</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat
              label="Quiz average"
              value={summary.quizAveragePercent === null ? "—" : `${summary.quizAveragePercent}%`}
              hint={`${summary.quizAttempts} drill${summary.quizAttempts === 1 ? "" : "s"}`}
            />
            <Stat
              label="Mock average"
              value={summary.mockAveragePercent === null ? "—" : `${summary.mockAveragePercent}%`}
              hint={`${summary.mockAttempts} mock${summary.mockAttempts === 1 ? "" : "s"}`}
            />
            <Stat label="Overall" value={quizLabel} hint="Quiz and mock combined" />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 p-4">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">
            Practical & viva readiness
          </h2>
          <p className="mt-2 text-lg font-black text-[#0F172A]">
            {summary.practicalViva.readinessLabel} · {summary.practicalViva.readinessPercent}%
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{summary.practicalViva.summary}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">
            {summary.practicalViva.nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-500">
            Top 3 weak topics this week
          </h2>
          <ol className="mt-3 space-y-3">
            {summary.weakTopics.map((topic, index) => (
              <li key={`${topic.topic}-${index}`} className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  {index + 1}. {topic.subject}
                </p>
                <p className="mt-1 font-black text-[#0F172A]">{topic.topic}</p>
                <p className="mt-1 text-sm text-slate-600">{topic.reason}</p>
                <p className="mt-2 text-sm font-semibold text-[#0F766E]">Next step: {topic.nextStep}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}
