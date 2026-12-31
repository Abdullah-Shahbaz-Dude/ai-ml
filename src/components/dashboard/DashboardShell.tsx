"use client";

import Link from "next/link";
import WhatsAppSupportLink from "@/components/WhatsAppSupportLink";
import { usePathname } from "next/navigation";
import { dashboardToolHref, type StudentSection, type StudyScope } from "@/lib/dashboard/toolRoutes";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { LayoutDashboard, GraduationCap, BrainCircuit, Sparkles, Timer, ClipboardCheck, CircleHelp, FlaskConical, Layers, FunctionSquare, CircleAlert, FileCheck, LibraryBig, Cpu, Code2, Route, BookOpen, BookText, UsersRound, UserRoundPlus, ClipboardList, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { DashboardRole } from "@/lib/dashboard/roles";
import DashboardSubjectSwitcher from "./DashboardSubjectSwitcher";
import { DashboardReaderFocusContext, useDashboardReaderFocusController } from "./DashboardReaderFocus";
import {DashboardSearchScopeSetter} from "./DashboardSearchScope";

const icons: Record<string, LucideIcon> = { dashboard: LayoutDashboard, school: GraduationCap, psychology: BrainCircuit, auto_awesome: Sparkles, timer: Timer, fact_check: ClipboardCheck, quiz: CircleHelp, science: FlaskConical, style: Layers, functions: FunctionSquare, error_outline: CircleAlert, rate_review: FileCheck, library_books: LibraryBig, memory: Cpu, code: Code2, account_tree: Route, menu_book: BookOpen, import_contacts: BookText, family_restroom: UsersRound, groups: UsersRound, person_add: UserRoundPlus, assignment: ClipboardList };

const StudentSectionContext = createContext<{ section: StudentSection; setSection: (next: StudentSection) => void; settingsHref:string }>({section:"overview",setSection:()=>{},settingsHref:"/dashboard/account"});
export const useStudentSection = () => useContext(StudentSectionContext);
const TutorSidebarContext = createContext<{container: HTMLDivElement | null; closeMobile: () => void}>({container:null,closeMobile:()=>{}});
export const useDashboardTutorSidebar = () => useContext(TutorSidebarContext);
const sections: Record<string, StudentSection> = { "#overview": "overview", "#progress": "progress", "#study-tools": "tools", "#parent-sharing": "parent" };

const studentGroups = [
  { title: "My dashboard", items: [
    ["Overview", "#overview", "dashboard"],
    ["My Progress", "#progress", "fact_check"],
    ["Study Tools", "#study-tools", "library_books"],
    ["Parent report", "#parent-sharing", "family_restroom"],
  ]},
  { title: "Quick access", items: [
    ["Focus Rooms", "/focus-rooms", "timer"],
    ["Board Test Session", "/test-session", "fact_check"],
    ["Mistake Bank", "/mistakes", "error_outline"],
    ["Academy", "/academy", "school"],
  ]},
];
const parentGroups = [{ title: "Family", items: [["Weekly report", "/dashboard", "family_restroom"], ["Academy", "/academy", "school"]] }];
const teacherGroups = [{ title: "Classroom", items: [["Class overview", "/dashboard", "dashboard"], ["Class roster", "#class-roster", "groups"], ["Class management", "#class-management", "person_add"], ["Assignments", "#class-assignments", "assignment"], ["Board test session", "/test-session", "fact_check"], ["Academy", "/academy", "school"], ["Paper grader", "/paper-grader", "rate_review"]] }];

export default function DashboardShell({ role, guest, name, children, initialSection = "overview", fullBleed = false, scope, isPreview = false, studySubject, readingWorkspace = false }: { role: DashboardRole; guest: boolean; name?: string; children: ReactNode; initialSection?: StudentSection; fullBleed?: boolean; scope?: StudyScope; isPreview?: boolean; studySubject?: string; readingWorkspace?: boolean }) {
  const setSearchScope=useContext(DashboardSearchScopeSetter);
  const activeGrade=scope?.grade,activeBoard=scope?.board;
  useLayoutEffect(()=>{
    setSearchScope(role==="student"&&!guest&&activeGrade&&activeBoard?{grade:activeGrade,board:activeBoard}:undefined);
    return()=>setSearchScope(undefined);
  },[setSearchScope,role,guest,activeGrade,activeBoard]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tutorSidebarTarget,setTutorSidebarTarget] = useState<HTMLDivElement | null>(null);
  const [section, setSection] = useState<StudentSection>(initialSection)
  const pathname = usePathname();
  const isTool = pathname !== "/dashboard";
  const academySubject = pathname.match(/^\/dashboard\/tools\/academy\/(?:punjab|fbise)\/(?:9th|10th|11th|12th)\/(physics|math|computer|chemistry|biology)(?:\/|$)/)?.[1];
  const assistantSubject = academySubject ?? studySubject;
  const assistantUrl = dashboardToolHref("/ai-tutor", !guest, scope);
  const assistantHref = assistantSubject ? assistantUrl + (assistantUrl.includes("?") ? "&" : "?") + new URLSearchParams({subject:assistantSubject}) : assistantUrl;

  const contentRef = useRef<HTMLDivElement>(null);
  const readingFocus = useDashboardReaderFocusController(readingWorkspace,contentRef);
  useLayoutEffect(() => { if (readingFocus.active) setMobileOpen(false); }, [readingFocus.active]);
  useLayoutEffect(() => { if (contentRef.current) contentRef.current.scrollTop = 0; }, [section, pathname]);
  const settingsHref=guest ? "/login?tab=signup&redirect=/dashboard/account" : isPreview ? "/dashboard/account?" + new URLSearchParams({preview:role,...(scope ?? {})}).toString() : "/dashboard/account";
  const groups = role === "parent" ? parentGroups : role === "teacher" ? teacherGroups : studentGroups;
  return (
    <div data-dashboard-shell className={`flex-1 bg-[#f7f9fb] text-slate-900 dark:bg-black dark:text-slate-100 ${readingWorkspace ? "flex h-full min-h-0 overflow-hidden" : "min-h-[calc(100vh-3rem)] lg:flex lg:min-h-0 lg:overflow-hidden"}`}>
      <div className={`flex w-full flex-col lg:min-h-0 lg:flex-row lg:overflow-hidden ${readingWorkspace ? "min-h-0 flex-1 overflow-hidden" : ""}`}>
        <div className="relative shrink-0 lg:contents">
        <button type="button" data-dashboard-chrome aria-hidden={readingFocus.active || undefined} inert={readingFocus.active} aria-expanded={mobileOpen} aria-controls="dashboard-navigation" className={`flex w-full items-center justify-between border-b border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d] px-4 text-sm font-semibold lg:hidden ${readingWorkspace ? "motion-safe:transition-[height,opacity] motion-safe:duration-200 motion-reduce:transition-none" : "py-3"} ${readingFocus.active ? "h-0 overflow-hidden border-b-0 py-0 pointer-events-none opacity-0" : readingWorkspace ? "h-[2.8rem] py-0" : ""}`} onClick={() => setMobileOpen(!mobileOpen)}><span className="capitalize">{guest ? "Guest preview" : role + " workspace"}</span><span className="text-teal-700 dark:text-[#00D2B4]">{mobileOpen ? "Close tools" : "Browse tools"} ▾</span></button>
        <aside id="dashboard-navigation" data-dashboard-chrome aria-hidden={readingFocus.active || undefined} inert={readingFocus.active} className={`${mobileOpen ? "absolute inset-x-0 top-full z-40 block max-h-[calc(100dvh-6rem)] overflow-y-auto shadow-lg" : "hidden"} border-r border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#0d0d0d] lg:static lg:block lg:h-full lg:max-h-none lg:shrink-0 lg:overflow-y-auto lg:overscroll-contain lg:shadow-none lg:[scrollbar-gutter:stable] ${readingWorkspace ? "motion-safe:transition-[width,opacity] motion-safe:duration-200 motion-reduce:transition-none" : ""} ${readingFocus.active ? "pointer-events-none opacity-0 lg:w-0 lg:border-r-0 lg:overflow-hidden" : "lg:w-64"}`}>
          <div className={`px-4 py-5 ${readingWorkspace ? "lg:w-64" : ""}`}>
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-[#121212] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00D2B4] text-sm font-black text-[#0F172A]">{guest ? "G" : (name || "U").charAt(0).toUpperCase()}</span>
              <div className="min-w-0"><p className="truncate text-sm font-bold">{guest ? "Guest preview" : name || "Your workspace"}</p><p className="text-xs capitalize text-slate-500 dark:text-slate-400">{guest ? "Explore for free" : role + " account"}</p>{role === "student" && scope && <p className="mt-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300">Class {scope.grade.replace("th","")} · {scope.board === "fbise" ? "FBISE" : "BISE"}</p>}</div>
            </div>
            {role === "student" && scope && academySubject && <DashboardSubjectSwitcher scope={scope} subject={academySubject} onNavigate={()=>setMobileOpen(false)} />}
            <nav aria-label="Dashboard tools" className="space-y-5">
              {role === "student" && <div>
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Your study companion</p>
                <Link
                  href={assistantHref}
                  onClick={() => setMobileOpen(false)}
                  aria-label="TOI"
                  aria-current={pathname === "/dashboard/tools/ai-tutor" ? "page" : undefined}
                  prefetch={false}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-colors focus-visible:outline-2 focus-visible:outline-[#00D2B4] ${pathname === "/dashboard/tools/ai-tutor" ? "border-[#0F172A] bg-[#0F172A] text-white dark:border-[#00D2B4] dark:bg-[#00D2B4] dark:text-[#0F172A]" : "border-slate-200 bg-white text-[#0F172A] hover:border-[#00D2B4] dark:border-neutral-800 dark:bg-[#121212] dark:text-white"}`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${pathname === "/dashboard/tools/ai-tutor" ? "bg-white/10 text-[#00D2B4] dark:bg-[#0F172A] dark:text-[#00D2B4]" : "bg-[#0F172A] text-[#00D2B4]"}`}><Sparkles size={20} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-black">TOI</span><span className={`block text-[11px] leading-snug ${pathname === "/dashboard/tools/ai-tutor" ? "text-slate-200 dark:text-[#0F172A]" : "text-slate-500 dark:text-slate-400"}`}>AI study assistant{scope ? ` · Class ${scope.grade.replace("th", "")}` : ""}</span></span>
                  <ArrowUpRight size={16} aria-hidden="true" className={pathname === "/dashboard/tools/ai-tutor" ? "shrink-0" : "shrink-0 text-teal-700 dark:text-[#00D2B4]"} />
                </Link>
              </div>}

              {groups.map(group => <div key={group.title}>
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{group.title}</p>
                {group.items.map(([label, href, icon]) => {
                  const Icon = icons[icon];
                  const target = role === "student" ? sections[href] : undefined;
                  const destination = role === "student" ? dashboardToolHref(href, !guest, scope) : href;
                  const active = target ? (!isTool && section === target) || (target === "parent" && pathname === "/dashboard/tools/parent-report") : pathname === destination.split(/[?#]/)[0] || (href === "/academy" && pathname.startsWith("/dashboard/tools/academy/"));
                  const brandTool = href === "/ai-tutor";
                  const style = `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition ${active ? "bg-[#0F172A] text-white font-bold dark:bg-[#00D2B4] dark:text-[#0F172A]" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-neutral-800 dark:hover:text-white"}`;
                  const content = brandTool ? <><Icon size={19} strokeWidth={2.2} className={`shrink-0 ${active ? "text-[#00D2B4] dark:text-[#0F172A]" : "text-[#0F766E] dark:text-[#00D2B4]"}`} aria-hidden />{label}</> : <><Icon size={17} strokeWidth={1.8} className="shrink-0" aria-hidden />{label}</>;
                  return target && isTool ? <Link key={href} href={"/dashboard?" + new URLSearchParams({section:target,...(isPreview ? {preview:role} : {}),...(scope ?? {})}).toString()} className={style} aria-current={active ? "page" : undefined}>{content}</Link> : target ? <button key={href} type="button" className={style} aria-current={active ? "page" : undefined} onClick={() => {setSection(target);setMobileOpen(false);}}>{content}</button> : <Link key={href} href={destination} aria-label={brandTool ? "TOI" : undefined} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={style}>{content}</Link>;
                })}
              </div>)}
            </nav>
            {pathname === "/dashboard/tools/ai-tutor" && <div data-dashboard-tutor-history ref={setTutorSidebarTarget} className="mt-5 border-t border-slate-200 pt-4 dark:border-neutral-800" />}
            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-neutral-800">
              <Link href={settingsHref} className="block rounded-lg bg-[#00D2B4] px-3 py-2 text-center text-sm font-bold text-[#09221f]">{guest ? "Create free account" : "Account settings"}</Link>
              <WhatsAppSupportLink onClick={() => setMobileOpen(false)}
                className="mt-2 flex w-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300" />
            </div>
          </div>
        </aside>
        </div>
        <div ref={contentRef} data-dashboard-content className={`min-w-0 flex-1 lg:h-full lg:min-h-0 lg:overscroll-contain ${readingFocus.active ? "lg:[scrollbar-gutter:auto]" : "lg:[scrollbar-gutter:stable]"} ${readingWorkspace ? "min-h-0 overflow-hidden" : fullBleed ? "h-[calc(100dvh-7rem)] overflow-hidden" : "px-3 py-5 sm:px-6 lg:overflow-y-auto lg:px-8 lg:py-8"}`}>
          <div className={fullBleed ? "h-full w-full overflow-hidden" : "mx-auto max-w-[1400px]"}><StudentSectionContext.Provider value={{section,setSection,settingsHref}}><TutorSidebarContext.Provider value={{container:tutorSidebarTarget,closeMobile:()=>setMobileOpen(false)}}><DashboardReaderFocusContext.Provider value={readingFocus}>{children}</DashboardReaderFocusContext.Provider></TutorSidebarContext.Provider></StudentSectionContext.Provider></div>
        </div>
      </div>
    </div>
  );
}
