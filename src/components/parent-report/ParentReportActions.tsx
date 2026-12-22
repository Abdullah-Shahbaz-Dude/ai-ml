"use client";

import type { ParentReportSnapshot } from "@/lib/parent-report/types";

export function buildWhatsAppText(snapshot: ParentReportSnapshot, shareUrl?: string | null): string {
  const { summary } = snapshot;
  const lines = [
    `Weekly progress — ${snapshot.displayName}`,
    `${snapshot.gradeLabel} · ${snapshot.boardLabel}`,
    `Week: ${snapshot.weekStart} to ${snapshot.weekEnd}`,
    "",
    `Active days: ${summary.activeDays}/7`,
    `Streak: ${summary.streakDays} day(s)`,
    `Lessons completed: ${summary.lessonsCompleted}`,
    `Chapters completed: ${summary.chaptersCompleted}`,
    `Quiz / mock average: ${summary.overallAveragePercent === null ? "No quiz yet" : `${summary.overallAveragePercent}%`}`,
    `Practical & viva: ${summary.practicalViva.readinessLabel} (${summary.practicalViva.readinessPercent}%)`,
    "",
    "Revise this week:",
    ...summary.weakTopics.map((topic, index) => `${index + 1}. ${topic.topic} — ${topic.nextStep}`),
  ];
  if (shareUrl) {
    lines.push("", `Parent link (read-only): ${shareUrl}`);
  }
  return lines.join("\n");
}

export function whatsappHref(snapshot: ParentReportSnapshot, shareUrl?: string | null): string {
  return `https://wa.me/?text=${encodeURIComponent(buildWhatsAppText(snapshot, shareUrl))}`;
}

export default function ParentReportActions({
  snapshot,
  shareUrl,
}: {
  snapshot: ParentReportSnapshot;
  shareUrl?: string | null;
}) {
  const downloadCard = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Weekly parent report</title></head><body style="font-family:Georgia,serif;padding:24px;color:#0f172a">${buildWhatsAppText(snapshot, shareUrl)
      .split("\n")
      .map((line) => `<p>${line || "&nbsp;"}</p>`)
      .join("")}</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `parent-report-${snapshot.weekStart || "week"}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="parent-report-actions flex flex-wrap gap-3">
      <a
        href={whatsappHref(snapshot, shareUrl)}
        target="_blank"
        rel="noreferrer"
        className="rounded-xl bg-[#128C7E] px-4 py-2 text-sm font-bold text-white"
      >
        Share on WhatsApp
      </a>
      <button
        type="button"
        onClick={() => window.print()}
        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A]"
      >
        Print card
      </button>
      <button
        type="button"
        onClick={downloadCard}
        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A]"
      >
        Download summary
      </button>
    </div>
  );
}
