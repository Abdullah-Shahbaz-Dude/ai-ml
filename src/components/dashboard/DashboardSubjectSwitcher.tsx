"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Atom, Calculator, Check, ChevronDown, Monitor, BookOpen } from "lucide-react";
import { dashboardAcademySubjectHref, type StudyScope } from "@/lib/dashboard/toolRoutes";

const subjects = [
  {slug:"physics",label:"Physics",icon:Atom},
  {slug:"math",label:"Mathematics",icon:Calculator},
  {slug:"computer",label:"Computer Science",icon:Monitor},
];

export default function DashboardSubjectSwitcher({scope,subject,onNavigate}: {scope:StudyScope;subject:string;onNavigate?:()=>void}) {
  const current = subjects.find(item => item.slug === subject);
  const CurrentIcon = current?.icon ?? BookOpen;
  const [open,setOpen] = useState(false);
  const menuId = useId();
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<"first"|"last"|null>(null);
  const options = () => Array.from(container.current?.querySelectorAll<HTMLAnchorElement>("[data-dashboard-subject-option]") ?? []);

  useEffect(() => {
    if (!open) return;
    const outside = (event:PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown",outside);
    if (pendingFocus.current) {
      const links = options();
      links[pendingFocus.current === "first" ? 0 : links.length - 1]?.focus();
      pendingFocus.current = null;
    }
    return () => document.removeEventListener("pointerdown",outside);
  },[open]);

  function onKeyDown(event:KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      button.current?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
    if (!open) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      pendingFocus.current = event.key === "ArrowDown" ? "first" : "last";
      setOpen(true);
      return;
    }
    const links = options();
    if (!links.length) return;
    event.preventDefault();
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? links.length-1 :
      event.key === "ArrowDown" ? (index+1)%links.length : (index <= 0 ? links.length-1 : index-1);
    links[next]?.focus();
  }

  return (
    <div ref={container} data-dashboard-subject-switcher className="relative mb-5 px-2" onKeyDown={onKeyDown}
      onBlur={event => { if (event.relatedTarget instanceof Node && !container.current?.contains(event.relatedTarget)) setOpen(false); }}>
      <p className="mb-1.5 px-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">Class {scope.grade.replace("th","")} subject</p>
      <button ref={button} type="button" aria-label="Switch subject" aria-expanded={open} aria-controls={menuId}
        onClick={()=>setOpen(value=>!value)}
        className={`flex w-full items-center gap-2.5 rounded-xl border bg-white px-2.5 py-2.5 text-left shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:bg-[#171c22] ${open ? "border-teal-400 dark:border-teal-700" : "border-slate-200 hover:border-teal-300 dark:border-neutral-800 dark:hover:border-teal-800"}`}>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-teal-100 bg-[#e0f7f3] text-[#0f766e] dark:border-teal-900 dark:bg-[#1c3732] dark:text-[#00D2B4]"><CurrentIcon size={17} aria-hidden /></span>
        <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-bold text-[#0f172a] dark:text-slate-100">{current?.label ?? "Choose core subject"}</span><span className="mt-0.5 block text-[10px] font-medium text-slate-500 dark:text-slate-400">Switch subject</span></span>
        <ChevronDown size={17} aria-hidden className={`shrink-0 text-slate-500 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <nav id={menuId} aria-label="Class subjects" className="absolute left-2 right-2 top-full z-50 mt-1.5 space-y-0.5 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-neutral-700 dark:bg-[#171c22]">
        {subjects.map(item => {
          const Icon = item.icon;
          const selected = item.slug === subject;
          return <Link key={item.slug} data-dashboard-subject-option href={dashboardAcademySubjectHref(scope,item.slug)} prefetch={false} aria-current={selected ? "page" : undefined}
            onClick={()=>{setOpen(false);onNavigate?.();}}
            className={`flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#00D2B4] ${selected ? "bg-[#e3f7f4] text-[#0f766e] dark:bg-[#1c3732] dark:text-[#00D2B4]" : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-neutral-800"}`}>
            <Icon size={16} className="shrink-0" aria-hidden /><span className="min-w-0 flex-1 truncate">{item.label}</span>{selected && <Check size={15} className="shrink-0" aria-hidden />}
          </Link>;
        })}
      </nav>}
    </div>
  );
}
