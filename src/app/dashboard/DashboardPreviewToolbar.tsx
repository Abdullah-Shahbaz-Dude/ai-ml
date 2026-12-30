"use client";

import { useRouter } from "next/navigation";
import type { StudyScope } from "@/lib/dashboard/toolRoutes";
import { ROLE_OPTIONS, type DashboardRole } from "@/lib/dashboard/roles";

export default function DashboardPreviewToolbar({role,pro,onProChange,scope}: {role: DashboardRole | null;pro?:boolean;onProChange?:(next:boolean)=>void;scope?:StudyScope}) {
  const router = useRouter();
  return <section aria-label="Development role preview" className="shrink-0 border-b border-amber-300 bg-amber-50 px-4 py-3 text-slate-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
    <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2">
      <div className="mr-3"><p className="text-xs font-black uppercase tracking-wider">Development preview</p><p className="text-xs">Sample dashboard only. Real roles and permissions are unchanged.</p></div>
      {ROLE_OPTIONS.map(option => <button key={option.id} type="button" aria-pressed={role === option.id} onClick={() => router.push("/dashboard?" + new URLSearchParams({preview:option.id,...(scope ?? {})}).toString())} className={`rounded-lg px-3 py-2 text-sm font-bold ${role === option.id ? "bg-teal-700 text-white" : "border border-amber-400 bg-white text-slate-900"}`}>{option.label}</button>)}
      <button type="button" aria-pressed={role === null} onClick={() => router.push("/dashboard?preview=account")} className="rounded-lg border border-amber-400 bg-white px-3 py-2 text-sm font-bold text-slate-900">My real account</button>
      {role === "student" && onProChange && <label className="ml-auto flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={pro} onChange={event => onProChange(event.target.checked)} /> Preview Pro</label>}
    </div>
  </section>;
}
