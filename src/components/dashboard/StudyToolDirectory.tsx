"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, BrainCircuit, ClipboardCheck, FlaskConical, Layers, LibraryBig, Timer, CircleAlert, FileCheck, FunctionSquare, UsersRound, type LucideIcon } from "lucide-react";
import type { ToolReadiness } from "@/lib/dashboard/types";
import { dashboardToolHref, type StudyScope } from "@/lib/dashboard/toolRoutes";

const groups = [
  {title:"Learn & understand", description:"Get unstuck, explore a chapter, or build your understanding.", tone:"teal", ids:["ai-tutor","academy","study-packs","derivations"]},
  {title:"Practice & exams", description:"Put your knowledge to the test before exam day.", tone:"indigo", ids:["test-session","practicals","paper-grader","flashcards"]},
  {title:"Focus & reflect", description:"Build a study routine, review errors and share your progress.", tone:"amber", ids:["focus","mistakes","parent-report"]},
] as const;

const features:Record<string,{icon:LucideIcon;title:string;purpose:string;action:string}> = {
  "ai-tutor":{icon:BrainCircuit,title:"TOI",purpose:"Ask a question or upload a photo when you get stuck.",action:"Ask TOI"},
  academy:{icon:BookOpen,title:"Academy",purpose:"Read chapter explanations and worked examples.",action:"Explore lessons"},
  "study-packs":{icon:LibraryBig,title:"Study Packs",purpose:"Find structured revision materials for your exams.",action:"Browse packs"},
  derivations:{icon:FunctionSquare,title:"Derivations",purpose:"Practise the steps in mathematical proofs and physics derivations.",action:"Practise steps"},
  "test-session":{icon:ClipboardCheck,title:"Board Test Session",purpose:"Try board-style questions and timed mock papers.",action:"Start practice"},
  practicals:{icon:FlaskConical,title:"Practical & Viva",purpose:"Prepare for experiments, observations and viva questions.",action:"Explore practicals"},
  "paper-grader":{icon:FileCheck,title:"Paper Grader",purpose:"Upload a handwritten answer for presentation feedback.",action:"Check an answer"},
  flashcards:{icon:Layers,title:"Flashcards",purpose:"Revise key ideas with quick recall practice.",action:"View flashcards"},
  focus:{icon:Timer,title:"Focus Rooms",purpose:"Start a quiet study session and track focused time.",action:"Enter a room"},
  mistakes:{icon:CircleAlert,title:"Mistake Bank",purpose:"Save mistakes and return to questions you found difficult.",action:"Review mistakes"},
  "parent-report":{icon:UsersRound,title:"Parent Report",purpose:"Preview your weekly progress card and manage your parent link.",action:"Open report"},
};

const tones = {
  teal:"bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
  indigo:"bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300",
  amber:"bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
} as const;

export default function StudyToolDirectory({tools,scope,signedIn}:{tools:ToolReadiness[];scope:StudyScope;signedIn:boolean}) {
  const known = new Set<string>(groups.flatMap(group=>[...group.ids]));
  const categories = [...groups.map(group=>({title:group.title,description:group.description,tone:group.tone,tools:group.ids.flatMap(id=>tools.filter(tool=>tool.id===id))})),{title:"More tools",description:"Explore additional study options.",tone:"teal" as const,tools:tools.filter(tool=>!known.has(tool.id))}];
  return <section aria-label="Study tools directory" className="space-y-7">
    {categories.filter(category=>category.tools.length).map(category=><section key={category.title} aria-label={category.title}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
        <div><h2 className="text-lg font-black tracking-tight">{category.title}</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{category.description}</p></div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{category.tools.length} tools</span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {category.tools.map(tool=>{
          const spec=features[tool.id]??{icon:BookOpen,title:tool.title,purpose:tool.summary,action:"Open tool"};
          const Icon=spec.icon;
          return <Link key={tool.id} href={dashboardToolHref(tool.href,signedIn,scope)} className="group flex min-h-[166px] flex-col rounded-2xl border border-slate-200 bg-white p-4 outline-none transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-700 dark:bg-[#14212b] dark:hover:border-teal-400">
            <div className="flex items-center justify-between gap-2">
              <span className={"flex h-10 w-10 items-center justify-center rounded-xl "+tones[category.tone]}><Icon size={21} strokeWidth={1.8} aria-hidden/></span>
              {tool.status==="preview"&&<span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-200">Preview</span>}
            </div>
            <h3 className="mt-3 text-[15px] font-extrabold">{spec.title}</h3>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{spec.purpose}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-700">
              <span className="flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300">{spec.action}<ArrowUpRight size={13} aria-hidden/></span>
              {tool.metric && !["Ready","Preview"].includes(tool.metric) && <span className="text-[11px] text-slate-500 dark:text-slate-400" title={tool.summary}>{tool.metric}</span>}
            </div>
          </Link>;
        })}
      </div>
    </section>)}
  </section>;
}
