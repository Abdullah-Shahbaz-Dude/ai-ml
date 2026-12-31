"use client";

import { useState, type FormEvent } from "react";
import ParentReportCard from "@/components/parent-report/ParentReportCard";
import type { ParentReportSnapshot } from "@/lib/parent-report/types";
import "@/components/parent-report/parent-report.css";

export default function ParentDashboardView({ preview = false }: { preview?: boolean } = {}) {
  const [link, setLink] = useState("");
  const [report, setReport] = useState<ParentReportSnapshot | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function openReport(event: FormEvent) {
    event.preventDefault();
    if (preview) return;
    setError("");
    setReport(null);
    const token = link.trim().match(/(?:^|\/parent-report\/)([A-Za-z0-9_-]{24,128})\/?(?:[?#].*)?$/)?.[1];
    if (!token) { setError("Enter a complete parent report link or valid report code."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/parent-report/public/" + encodeURIComponent(token), { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.snapshot) throw new Error(json.error || "Report unavailable.");
      setReport(json.snapshot);
    } catch (err) { setError(err instanceof Error ? err.message : "Report unavailable."); }
    finally { setBusy(false); }
  }
  return <div className="space-y-6">
    <div><p className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-[#00D2B4]">Parent workspace · read only</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Your child’s weekly report</h1><p className="mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-400">View progress shared by your child. Reports are read-only and cannot be changed from this workspace.</p></div>
    <section className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d] p-5 sm:p-7">
      <h2 className="text-lg font-bold">{report ? "Open another shared report" : "Connect to a report"}</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Ask your child to generate a read-only parent report link in their student dashboard, then paste it here. No student data is displayed until a valid link is provided.</p>
      <form onSubmit={openReport} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input aria-label="Parent report link or code" value={link} onChange={event => setLink(event.target.value)} required placeholder="Paste parent report link" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 dark:border-neutral-700 dark:bg-black dark:text-white" />
        <button disabled={busy || preview} type="submit" className="rounded-xl bg-[#00D2B4] px-5 py-3 text-sm font-bold text-slate-950 disabled:opacity-60">{busy ? "Loading…" : "View report"}</button>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
    {report && <ParentReportCard snapshot={report} />}
    {!report && !busy && <p className="rounded-xl border border-dashed border-slate-300 dark:border-neutral-800 p-8 text-center text-sm text-slate-600 dark:text-slate-400">No report connected yet. Your child controls what is shared.</p>}
  </div>;
}
