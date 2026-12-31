"use client";
import { useRouter } from "next/navigation";
import { dashboardAcademySubjectHref, type StudyScope } from "@/lib/dashboard/toolRoutes";

const subjects = [
  {slug:"physics",label:"Physics"},
  {slug:"math",label:"Mathematics"},
  {slug:"computer",label:"Computer Science"},
];
export default function DashboardSubjectSwitcher({scope,subject}:{scope:StudyScope;subject:string}) {
  const router = useRouter();
  return <label className="mb-5 block px-2">
    <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Class {scope.grade.replace("th","")} subject</span>
    <select
      aria-label="Switch subject"
      value={subjects.some(s=>s.slug===subject) ? subject : ""}
      onChange={event=>{ if(event.target.value) router.push(dashboardAcademySubjectHref(scope,event.target.value)); }}
      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:border-neutral-800 dark:bg-[#121212] dark:text-slate-200"
    >
      {!subjects.some(s=>s.slug===subject) && <option value="">Choose core subject</option>}
      {subjects.map(s=><option key={s.slug} value={s.slug}>{s.label}</option>)}
    </select>
  </label>;
}
