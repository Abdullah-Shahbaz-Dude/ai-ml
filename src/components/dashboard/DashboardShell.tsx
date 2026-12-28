"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, GraduationCap, BrainCircuit, Sparkles, Timer, ClipboardCheck, CircleHelp, FlaskConical, Layers, FunctionSquare, CircleAlert, FileCheck, LibraryBig, Cpu, Code2, Route, BookOpen, BookText, UsersRound, UserRoundPlus, ClipboardList, type LucideIcon } from "lucide-react";
import type { DashboardRole } from "@/lib/dashboard/roles";

const icons: Record<string, LucideIcon> = { dashboard: LayoutDashboard, school: GraduationCap, psychology: BrainCircuit, auto_awesome: Sparkles, timer: Timer, fact_check: ClipboardCheck, quiz: CircleHelp, science: FlaskConical, style: Layers, functions: FunctionSquare, error_outline: CircleAlert, rate_review: FileCheck, library_books: LibraryBig, memory: Cpu, code: Code2, account_tree: Route, menu_book: BookOpen, import_contacts: BookText, family_restroom: UsersRound, groups: UsersRound, person_add: UserRoundPlus, assignment: ClipboardList };

const studentGroups = [
  { title: "Study", items: [
    ["Overview", "/dashboard", "dashboard"],
    ["STEM Academy", "/academy", "school"], ["AI & ML", "/ai-ml", "psychology"],
    ["AI Tutor", "/ai-tutor", "auto_awesome"], ["Focus rooms", "/focus-rooms", "timer"],
  ] },
  { title: "Practice & revision", items: [
    ["Board test session", "/test-session", "fact_check"], ["Exam prep & MCQs", "/academy/exam-prep", "quiz"],
    ["Practicals & viva", "/practicals", "science"], ["Flashcards", "/flashcards", "style"],
    ["Derivations & proofs", "/derivations", "functions"], ["Mistake bank", "/mistakes", "error_outline"],
    ["Paper grader", "/paper-grader", "rate_review"], ["Study packs", "/study-packs", "library_books"],
  ] },
  { title: "Explore", items: [
    ["GPU labs", "/ai-lab", "memory"], ["Coding practice", "/practice", "code"], ["Learning roadmap", "/roadmap", "account_tree"],
    ["Papers vault", "/papers", "menu_book"], ["Concept book", "/concepts", "import_contacts"], ["Parent report", "/parent-report", "family_restroom"],
  ] },
];
const parentGroups = [{ title: "Family", items: [["Weekly report", "/dashboard", "family_restroom"], ["Academy", "/academy", "school"]] }];
const teacherGroups = [{ title: "Classroom", items: [["Class overview", "/dashboard", "dashboard"], ["Class roster", "#class-roster", "groups"], ["Class management", "#class-management", "person_add"], ["Assignments", "#class-assignments", "assignment"], ["Board test session", "/test-session", "fact_check"], ["Academy", "/academy", "school"], ["Paper grader", "/paper-grader", "rate_review"]] }];

export default function DashboardShell({ role, guest, name, children }: { role: DashboardRole; guest: boolean; name?: string; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const groups = role === "parent" ? parentGroups : role === "teacher" ? teacherGroups : studentGroups;
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f7f9fb] text-slate-900 dark:bg-[#0b1118] dark:text-slate-100">
      <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
        <button type="button" aria-expanded={mobileOpen} className="flex items-center justify-between border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-[#101923] px-4 py-3 text-sm font-semibold lg:hidden" onClick={() => setMobileOpen(!mobileOpen)}><span className="capitalize">{guest ? "Guest preview" : role + " workspace"}</span><span className="text-teal-700 dark:text-[#00D2B4]">{mobileOpen ? "Close tools" : "Browse tools"} ▾</span></button>
        <aside className={`${mobileOpen ? "block" : "hidden"} border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101923] lg:sticky lg:top-16 lg:block lg:h-[calc(100vh-4rem)] lg:w-60 lg:shrink-0 lg:overflow-y-auto`}>
          <div className="px-4 py-5">
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-[#eef8f7] dark:border-slate-700/70 dark:bg-[#17232d] p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#00D2B4]/15 text-sm font-black text-teal-700 dark:text-[#00D2B4]">{guest ? "G" : (name || "U").charAt(0).toUpperCase()}</span>
              <div className="min-w-0"><p className="truncate text-sm font-bold">{guest ? "Guest preview" : name || "Your workspace"}</p><p className="text-xs capitalize text-slate-500 dark:text-slate-400">{guest ? "Explore for free" : role + " account"}</p></div>
            </div>
            <nav aria-label="Dashboard tools" className="space-y-5">
              {groups.map(group => <div key={group.title}>
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">{group.title}</p>
                {group.items.map(([label, href, icon]) => { const Icon = icons[icon]; return <Link key={href} href={href} onClick={() => setMobileOpen(false)} aria-current={href === "/dashboard" ? "page" : undefined} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition ${href === "/dashboard" ? "bg-[#00D2B4]/12 text-teal-800 dark:text-[#00D2B4]" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"}`}><Icon size={17} strokeWidth={1.8} className="shrink-0" aria-hidden />{label}{href === "/flashcards" && <span className="ml-auto text-[10px] text-slate-500">Preview</span>}</Link> })}
              </div>)}
            </nav>
            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-700">
              <Link href={guest ? "/login?tab=signup" : "/account"} className="block rounded-lg bg-[#00D2B4] px-3 py-2 text-center text-sm font-bold text-[#09221f]">{guest ? "Create free account" : "Account settings"}</Link>
              <Link href="/" className="mt-3 block px-2 text-xs text-slate-600 hover:text-teal-700 dark:text-slate-400 dark:hover:text-white">Back to website ↗</Link>
            </div>
          </div>
        </aside>
        <div className="min-w-0 flex-1 px-3 py-5 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1160px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
