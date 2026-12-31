"use client";
import { useState } from "react";
import { GraduationCap, UsersRound, School } from "lucide-react";
import { ROLE_OPTIONS, type DashboardRole } from "@/lib/dashboard/roles";

export default function RolePicker({ onChoose, busy, error }: {
  onChoose: (role: DashboardRole) => Promise<void>; busy: boolean; error: string | null;
}) {
  const icons = { student: GraduationCap, parent: UsersRound, teacher: School };
  const [role, setRole] = useState<DashboardRole | null>(null);
  return <section className="mx-auto max-w-3xl px-4 py-12 sm:py-20">
    <p className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-[#00D2B4]">Account setup · one time</p>
    <h1 className="mt-3 text-3xl font-black sm:text-4xl">Choose your workspace</h1>
    <p className="mt-3 text-slate-600 dark:text-slate-400">Choose the account role that fits you. This choice is permanent, and determines which dashboard you see.</p>
    <div role="group" aria-label="Account role" className="mt-8 grid gap-3 sm:grid-cols-3">
      {ROLE_OPTIONS.map(option => { const Icon = icons[option.id]; return <button type="button" key={option.id} aria-pressed={role === option.id} disabled={busy} onClick={() => setRole(option.id)} className={`rounded-xl border p-5 text-left transition ${role === option.id ? "border-[#00D2B4] bg-white ring-2 ring-[#00D2B4] dark:bg-neutral-900" : "border-slate-200 bg-white hover:border-teal-500 dark:border-neutral-800 dark:bg-[#0d0d0d] dark:hover:border-slate-500"}`}>
        <Icon className="text-teal-700 dark:text-[#00D2B4]" size={28} strokeWidth={1.8} aria-hidden />
        <span className="mt-4 block text-lg font-bold">{option.label}</span>
        <span className="mt-2 block text-sm text-slate-600 dark:text-slate-400">{option.hint}</span>
      </button> })}
    </div>
    {error && <p role="alert" className="mt-5 text-sm text-rose-700 dark:text-rose-300">{error}</p>}
    <button type="button" disabled={!role || busy} onClick={() => role && void onChoose(role)} className="mt-7 rounded-xl bg-[#00D2B4] px-6 py-3 text-sm font-black text-[#09221f] disabled:opacity-50">{busy ? "Saving role…" : "Confirm and continue"}</button>
  </section>;
}
