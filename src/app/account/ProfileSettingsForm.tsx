"use client";
import { useState, type FormEvent } from "react";
import type { DashboardRole } from "@/lib/dashboard/roles";
import type { StudyScope } from "@/lib/dashboard/toolRoutes";
import type { DashboardGradeId, DashboardBoardId } from "@/lib/dashboard/types";
import { persistBoardClass } from "@/lib/dashboard/storage";

export default function ProfileSettingsForm({initialName,role,scope,preview,onSaved}: {
  initialName:string;role:DashboardRole|null;scope?:StudyScope|null;preview?:boolean;onSaved:(name:string,scope:StudyScope|null)=>void;
}) {
  const [name,setName]=useState(initialName);
  const [grade,setGrade]=useState<DashboardGradeId>(scope?.grade ?? "9th");
  const [board,setBoard]=useState<DashboardBoardId>(scope?.board ?? "punjab");
  const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  async function save(event:FormEvent) {
    event.preventDefault();setError("");setNotice("");
    if (!name.trim() || name.trim().length>80) {setError("Enter a valid display name.");return;}
    const nextScope=role==="student"?{grade,board}:null;
    if (preview) {onSaved(name.trim(),nextScope);setNotice("Preview updated. No real account data was changed.");return;}
    setSaving(true);
    try {
      const res=await fetch("/api/auth/profile",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,...(nextScope ?? {})})});
      const data=await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save profile.");
      if (data.studyScope) persistBoardClass(data.studyScope.grade,data.studyScope.board);
      onSaved(data.name,data.studyScope); setNotice("Account settings saved.");
      window.dispatchEvent(new Event("aiml_auth_changed"));
    } catch(err) {setError(err instanceof Error?err.message:"Could not save settings.");}
    finally {setSaving(false);}
  }
  const field="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
  return <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#14212b]">
    <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-black">Personal profile</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your display name and study preferences.</p></div><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold capitalize text-teal-800 dark:bg-teal-950 dark:text-teal-300">{role ?? "Role not selected"}</span></div>
    <form onSubmit={save} className="mt-5 space-y-5">
      <label className="block text-sm font-bold">Display name<input className={field} value={name} maxLength={80} required onChange={e=>setName(e.target.value)} /></label>
      {role==="student" && <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">Class<select className={field} value={grade} onChange={e=>setGrade(e.target.value as DashboardGradeId)}>{["9th","10th","11th","12th"].map(g=><option key={g} value={g}>Class {g.replace("th","")}</option>)}</select></label>
        <label className="text-sm font-bold">Board<select className={field} value={board} onChange={e=>setBoard(e.target.value as DashboardBoardId)}><option value="punjab">Punjab BISE</option><option value="fbise">FBISE</option></select></label>
      </div>}
      <p className="text-xs text-slate-500 dark:text-slate-400">Your role stays fixed. {role==="student"?"Change your class when you move up a year; your earlier class records are retained.":""}</p>
      <div className="flex flex-wrap items-center gap-3"><button disabled={saving} type="submit" className="rounded-xl bg-[#00D2B4] px-5 py-3 text-sm font-black text-slate-950 disabled:opacity-60">{saving?"Saving…":"Save changes"}</button>{notice&&<p role="status" className="text-sm font-bold text-teal-700 dark:text-teal-300">{notice}</p>}{error&&<p role="alert" className="text-sm text-rose-600">{error}</p>}</div>
    </form>
  </section>;
}
