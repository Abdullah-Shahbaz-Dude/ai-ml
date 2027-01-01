"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, FlaskConical, Play, Search, X, ArrowDown } from "lucide-react";
import type { SimulationEntry, SimulationSource } from "./types";

const SimRenderer = dynamic(() => import("@/app/ai-ml/components/LessonMarkdownSimRenderer"), {
  ssr: false,
  loading: () => <div className="flex min-h-52 items-center justify-center text-sm font-semibold text-slate-500" role="status">Loading interactive simulation…</div>
});
const PAGE_SIZE=24;
const cx="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-slate-200";
const displayGrade=(g:string)=>"Class "+g.replace("th","");
const pretty=(t:string)=>t.replace(/-/g," ").replace(/^./,c=>c.toUpperCase());

function SourceLink({source, compact=false}:{source:SimulationSource; compact?:boolean}) {
  if (!source.href) return <span className="text-xs text-slate-500">{source.label}</span>;
  return <Link prefetch={false} href={source.href} title={`${displayGrade(source.grade)} · ${source.chapterTitle} · ${source.label}`} className={`inline-flex items-center gap-1.5 font-semibold hover:underline focus-visible:ring-2 focus-visible:ring-teal-600 rounded-sm text-teal-700 dark:text-[#00D2B4] ${compact?"text-xs":"text-sm"}`}>
    {compact?<BookOpen size={14} aria-hidden/>:<ExternalLink size={15} aria-hidden/>}<span>{source.label}</span>
  </Link>;
}

/* Only visible previews are eligible to mount. A bounded set keeps the original
   client simulation bundle and WebGL/animation work off distant cards. */
function useVisiblePreviews(gallery:RefObject<HTMLDivElement|null>, renderKey:string, dialogOpen:boolean) {
  const [active,setActive]=useState<string[]>([]);
  useEffect(()=>{
    const root=gallery.current;
    if(!root || dialogOpen){setActive([]);return;}
    let frame=0;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>{
      frame=0;
      if(document.hidden){setActive([]);return;}
      const mobile=window.innerWidth<640;
      const cap=motion.matches?2:mobile?2:6;
      const height=window.innerHeight;
      const entries=[...root.querySelectorAll<HTMLElement>("[data-preview-slot]")].map(el=>{
        const r=el.getBoundingClientRect();
        const visible=Math.min(r.bottom,height)-Math.max(r.top,0);
        return {id:el.dataset.previewSlot!,visible,distance:Math.abs((r.top+r.bottom)/2-height/2)};
      }).filter(item=>item.visible>30).sort((a,b)=>b.visible-a.visible||a.distance-b.distance);
      const next=entries.slice(0,cap).map(item=>item.id);
      setActive(prev=>prev.length===next.length&&prev.every((id,index)=>id===next[index])?prev:next);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const observer=new IntersectionObserver(schedule,{threshold:[0,.1,.35,.7,1]});
    root.querySelectorAll("[data-preview-slot]").forEach(el=>observer.observe(el));
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    document.addEventListener("visibilitychange",schedule);
    motion.addEventListener("change",schedule);
    schedule();
    return()=>{
      observer.disconnect();
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
      document.removeEventListener("visibilitychange",schedule);
      motion.removeEventListener("change",schedule);
      cancelAnimationFrame(frame);
    };
  },[gallery,renderKey,dialogOpen]);
  return active;
}

/* A real renderer lives in a scaled, inert crop; choose its existing principal
   canvas, chart, matrix or machine instead of inventing a lookalike. Controls
   belong to the full launch, not to the gallery. */
function LivePreview({entry,active}:{entry:SimulationEntry;active:boolean}) {
  const viewport=useRef<HTMLDivElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const outer=viewport.current, inner=stage.current;
    if(!active||!outer||!inner)return;
    let frame=0;
    const scopeSvgIds=()=>{
      // Several older lesson renderers use fixed SVG pattern/gradient IDs.
      // Isolate the gallery copies so a neighboring preset can't borrow a
      // different card's definitions. The full launched renderer is untouched.
      inner.querySelectorAll("svg").forEach((svg,index)=>{
        const prefix="preview-"+entry.id+"-"+index+"-";
        const ids=new Map<string,string>();
        svg.querySelectorAll("[id]").forEach(node=>{
          const actual=node.getAttribute("id")||"";
          if(!actual)return;
          const original=node.getAttribute("data-preview-id-original")||actual;
          const scoped=prefix+original;
          ids.set(original,scoped);
          if(actual!==scoped){
            node.setAttribute("data-preview-id-original",original);
            node.setAttribute("id",scoped);
          }
        });
        if(!ids.size)return;
        svg.querySelectorAll("[fill],[stroke],[clip-path],[mask],[filter],[marker-start],[marker-mid],[marker-end],[href],[xlink\\:href],[style]").forEach(node=>{
          for(const attr of [...node.attributes]){
            let next=attr.value.replace(/url\(#([^)]*)\)/g,(raw,id)=>ids.has(id)?"url(#"+ids.get(id)+")":raw);
            if((attr.name==="href"||attr.name==="xlink:href")&&next.startsWith("#")&&ids.has(next.slice(1)))next="#"+ids.get(next.slice(1));
            if(next!==attr.value)node.setAttribute(attr.name,next);
          }
        });
      });
    };
    const fit=()=>{
      frame=0;
      scopeSvgIds();
      inner.style.transform="none";
      const box=inner.getBoundingClientRect();
      const view=outer.getBoundingClientRect();
      const candidates=[...inner.querySelectorAll<HTMLElement|SVGElement>('svg,canvas,[data-simulation-preview],[role="img"],table,div[class*="grid-cols-"][class*="font-mono"],div[class*="grid-cols-"][class*="bg-slate-900"],div[class*="shadow-inner"][class*="relative"]')].map(el=>{
        const r=el.getBoundingClientRect();
        const explicit=el.hasAttribute("data-simulation-preview");
        const graphic=/^(svg|canvas)$/i.test(el.tagName);
        return {r,score:r.width*r.height*(explicit?8:graphic?2:1)};
      }).filter(item=>item.r.width>=130&&item.r.height>=55&&item.r.height<=900).sort((a,b)=>b.score-a.score);
      const target=candidates[0]?.r;
      const x=target?target.left-box.left:0;
      const y=target?target.top-box.top:0;
      const w=target?target.width:box.width;
      const h=target?target.height:Math.min(box.height,420);
      if(!w||!h||!view.width||!view.height)return;
      const scale=Math.min((view.width-12)/w,(view.height-12)/h,1.25);
      const left=(view.width-w*scale)/2-x*scale;
      const top=(view.height-h*scale)/2-y*scale;
      inner.style.transform=`translate(${left}px,${top}px) scale(${scale})`;
      inner.style.opacity="1";
      inner.dataset.fitted="true";
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(fit);};
    const resize=new ResizeObserver(schedule);
    resize.observe(outer);resize.observe(inner);
    const mutation=new MutationObserver(schedule);
    mutation.observe(inner,{subtree:true,childList:true});
    schedule();
    return()=>{mutation.disconnect();resize.disconnect();cancelAnimationFrame(frame);};
  },[active,entry.id]);
  return <div ref={viewport} data-preview-slot={entry.id} className="relative h-[205px] sm:h-[220px] w-full overflow-hidden bg-[#f7f9fb] dark:bg-neutral-950">
    {active?<div data-live-simulation={entry.id} ref={stage} aria-hidden="true" inert className="absolute left-0 top-0 w-[640px] origin-top-left pointer-events-none opacity-0 [&_*]:motion-reduce:!animate-none [&_*]:motion-reduce:!transition-none">
      <SimRenderer context="gallery" attrs={entry.attrs} idx={0}/>
    </div>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-neutral-500" aria-hidden="true"><FlaskConical size={28} strokeWidth={1.5}/><span className="text-[11px] font-medium">Live preview loads on scroll</span></div>}
  </div>;
}

export function SimulationLibrary({entries,fileCount,placementCount,typeCount}:{entries:SimulationEntry[];fileCount:number;placementCount:number;typeCount:number}) {
  const [grade,setGrade]=useState("all"), [chapter,setChapter]=useState("all"), [type,setType]=useState("all"), [q,setQ]=useState("");
  const [limit,setLimit]=useState(PAGE_SIZE), [selected,setSelected]=useState<SimulationEntry|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const gallery=useRef<HTMLDivElement>(null);
  useEffect(()=>{ if(selected && dialog.current && !dialog.current.open) dialog.current.showModal(); },[selected]);
  const chapterOptions=useMemo(()=>{
    const map=new Map<string,string>();
    for(const e of entries)for(const s of e.sources)if(grade==="all"||s.grade===grade)map.set(s.grade+"-"+s.chapter,`${displayGrade(s.grade)} · Ch ${Number(s.chapter)}: ${s.chapterTitle}`);
    return [...map.entries()].sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true}));
  },[entries,grade]);
  const types=useMemo(()=>[...new Set(entries.filter(e=>e.sources.some(s=>(grade==="all"||s.grade===grade)&&(chapter==="all"||chapter===s.grade+"-"+s.chapter))).map(e=>e.type))].sort(),[entries,grade,chapter]);
  const filtered=useMemo(()=>{
    const terms=q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return entries.filter(e=>{
      const relevant=e.sources.filter(s=>(grade==="all"||s.grade===grade)&&(chapter==="all"||chapter===s.grade+"-"+s.chapter));
      const text=[e.title,e.type.replace(/-/g," "),e.attrs.preset,e.attrs.mode,e.attrs.expr,e.attrs.expression,...relevant.flatMap(s=>[displayGrade(s.grade),s.chapterTitle,`chapter ${Number(s.chapter)}`,s.label])].join(" ").toLowerCase();
      return relevant.length>0 && (type==="all"||e.type===type)&&terms.every(term=>text.includes(term));
    });
  },[entries,grade,chapter,type,q]);
  const visible=useVisiblePreviews(gallery,filtered.slice(0,limit).map(entry=>entry.id).join(","),Boolean(selected));
  const reset=()=>{setGrade("all");setChapter("all");setType("all");setQ("");setLimit(PAGE_SIZE);};
  const isFiltered=grade!=="all"||chapter!=="all"||type!=="all"||q!=="";
  return <main className="min-h-screen bg-[#f7f9fb] dark:bg-[#080808] text-slate-900 dark:text-slate-100">
    <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] dark:bg-black dark:border-[#1F1F1F] px-5 sm:px-6 pt-11 pb-12 sm:pt-16 sm:pb-16">
      <div className="mx-auto max-w-7xl">
        <Link href="/ai-lab" prefetch={false} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-700 dark:text-slate-300"><ArrowLeft size={15}/> AI & STEM Lab</Link>
        <p className="mt-7 flex items-center gap-1.5 text-xs uppercase font-bold tracking-wide text-slate-500 dark:text-slate-400"><FlaskConical size={15} className="text-teal-700 dark:text-[#00D2B4]"/> Mathematics · Interactive learning</p>
        <h1 aria-label="Simulation Library" className="mt-4 font-black tracking-tighter leading-[.9] text-[#0F172A] dark:text-white">
          <span className="block text-[clamp(2.8rem,8vw,7rem)] uppercase">Simulation</span>
          <span className="block text-[clamp(2.6rem,7vw,6.25rem)] uppercase"><span className="font-serif lowercase italic font-normal tracking-normal text-teal-700 dark:text-[#00D2B4]">library.</span></span>
        </h1>
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end border-t border-slate-200/60 dark:border-[#1F1F1F] pt-6 sm:pt-8">
          <p className="lg:col-span-8 text-lg sm:text-xl font-medium leading-snug text-slate-700 dark:text-slate-300 max-w-2xl">See mathematics in action. Explore the actual interactive diagrams and numerical models inside TOI lessons and worked solutions.</p>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end">
            <a href="#simulation-catalog" className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] dark:bg-[#00D2B4] dark:text-slate-950 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1E293B] dark:hover:bg-[#00baa0]">Explore {entries.length} simulations <ArrowDown size={17} className="text-[#00D2B4] dark:text-slate-950"/></a>
          </div>
        </div>
      </div>
    </section>
    <section className="border-b border-slate-200/60 bg-white dark:bg-[#070707] dark:border-[#1F1F1F] px-5 sm:px-6 py-5">
      <div className="mx-auto max-w-7xl grid grid-cols-3 gap-4 divide-x divide-slate-200 dark:divide-neutral-800">
        {[[entries.length,"Interactive setups"],[typeCount,"Simulation types"],[placementCount,"Lesson placements"]].map(([number,label],idx)=><div key={label} className={idx?"pl-4 sm:pl-7":""}><div className="font-black text-2xl sm:text-3xl tracking-tight text-[#0F172A] dark:text-white font-mono">{number}</div><div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</div></div>)}
      </div>
    </section>
    <section id="simulation-catalog" className="scroll-mt-24 max-w-[1320px] mx-auto px-4 sm:px-8 py-7 sm:py-10 grid lg:grid-cols-[225px_minmax(0,1fr)] gap-5 lg:gap-7 items-start">
      <aside aria-label="Simulation filters" className="rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 p-4 lg:sticky lg:top-24">
        <h2 className="font-bold text-sm mb-3">Find by curriculum</h2>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
          <label className="flex flex-col gap-1.5 text-xs font-bold">Class<select value={grade} className={cx} onChange={e=>{setGrade(e.target.value);setChapter("all");setType("all");setLimit(PAGE_SIZE)}}><option value="all">All classes</option>{["9th","10th","11th","12th"].map(g=><option key={g} value={g}>{displayGrade(g)}</option>)}</select></label>
          <label className="flex flex-col gap-1.5 text-xs font-bold">Chapter<select value={chapter} className={cx} onChange={e=>{setChapter(e.target.value);setType("all");setLimit(PAGE_SIZE)}}><option value="all">All chapters</option>{chapterOptions.map(([value,name])=><option key={value} value={value}>{name}</option>)}</select></label>
          <label className="flex flex-col gap-1.5 text-xs font-bold col-span-2 lg:col-span-1">Simulation type<select value={type} className={cx} onChange={e=>{setType(e.target.value);setLimit(PAGE_SIZE)}}><option value="all">All types</option>{types.map(t=><option key={t} value={t}>{pretty(t)}</option>)}</select></label>
        </div>
        <div className="mt-4 border-t border-slate-100 dark:border-neutral-800 pt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Repeated versions of the same setup are grouped. {fileCount} lesson and solution source files are represented.</div>
      </aside>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
          <div><h2 className="font-bold text-lg">Explore simulations</h2><p role="status" className="text-xs text-slate-500 dark:text-slate-400">{filtered.length} matching {filtered.length===1?"setup":"setups"}</p></div>
          <div className="flex flex-wrap gap-2 min-w-0 w-full sm:w-auto">
            <label className="flex min-w-0 grow items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 dark:bg-neutral-900 dark:border-neutral-800"><Search size={15} className="shrink-0 text-slate-500"/><input aria-label="Search simulations" type="search" placeholder="Search topics, questions…" className="min-w-0 w-full sm:w-48 bg-transparent py-2.5 outline-none text-sm" value={q} onChange={e=>{setQ(e.target.value);setLimit(PAGE_SIZE)}}/></label>
            <button type="button" disabled={!isFiltered} className={cx+" disabled:opacity-40"} onClick={reset}>Clear filters</button>
          </div>
        </div>
        {!filtered.length?<div className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-center py-16 px-4"><p className="font-bold">No embedded simulations match these filters.</p><p className="mt-2 text-sm text-slate-500">For additional class-specific experiments, explore the AI & STEM Lab.</p><Link className="mt-4 inline-flex items-center gap-2 font-semibold text-teal-700 dark:text-[#00D2B4] hover:underline" href="/ai-lab" prefetch={false}>Browse the Lab <ArrowRight size={16}/></Link></div>:
        <div ref={gallery} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.slice(0,limit).map(entry=>{
            const matching=entry.sources.filter(s=>(grade==="all"||grade===s.grade)&&(chapter==="all"||chapter===s.grade+"-"+s.chapter));
            const source=matching.find(s=>s.href)||matching[0]||entry.sources[0];
            return <article key={entry.id} className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:bg-neutral-900 dark:border-neutral-800 flex flex-col shadow-sm">
              <div className="relative group">
                <LivePreview entry={entry} active={!selected&&visible.includes(entry.id)}/>
                <button type="button" aria-label={`Open ${entry.title} — ${source.label}`} onClick={()=>setSelected(entry)} className="absolute inset-0 border-0 bg-transparent text-left w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-600">
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] dark:bg-[#00D2B4] dark:text-slate-950 text-white px-3 py-2 text-xs font-bold shadow-sm transition group-hover:translate-y-[-1px]"><Play size={13} fill="currentColor"/> Launch</span>
                </button>
              </div>
              <div className="flex flex-col gap-3 p-4 flex-1">
                <div className="flex gap-2 items-center flex-wrap text-[10px] uppercase font-bold tracking-wide text-teal-700 dark:text-[#00D2B4]"><span>{displayGrade(source.grade)}</span><span aria-hidden="true">·</span><span>Ch {Number(source.chapter)}</span></div>
                <h3 className="text-base font-bold leading-snug break-words">{entry.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{source.chapterTitle}</p>
                <SourceLink source={source} compact/>
                {matching.length>1&&<span className="text-[11px] text-slate-500">+{matching.length-1} more reference{matching.length>2?"s":""}</span>}

              </div>
            </article>;
          })}
        </div>}
        {limit<filtered.length&&<button type="button" onClick={()=>setLimit(n=>n+PAGE_SIZE)} className="mx-auto mt-6 block rounded-lg border border-slate-200 bg-white dark:bg-neutral-900 dark:border-neutral-700 px-6 py-3 text-sm font-bold hover:border-teal-600">Show more · {Math.min(limit,filtered.length)} of {filtered.length}</button>}
      </div>
    </section>
    <dialog ref={dialog} onClose={()=>setSelected(null)} aria-labelledby="simulation-dialog-title" className="fixed inset-0 m-auto w-[calc(100%-1rem)] sm:w-[95vw] max-w-6xl max-h-[92dvh] rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-slate-900 dark:text-slate-100 p-0 backdrop:bg-slate-950/70">
      {selected&&<>
        <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 sm:p-5">
          <div><div className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-[#00D2B4]">Interactive simulation</div><h2 id="simulation-dialog-title" className="mt-1 text-lg sm:text-2xl font-extrabold leading-snug">{selected.title}</h2></div>
          <button type="button" className="rounded-lg border border-slate-200 dark:border-neutral-700 p-2 hover:bg-slate-100 dark:hover:bg-neutral-800" aria-label="Close simulation" onClick={()=>dialog.current?.close()}><X size={22}/></button>
        </header>
        <div className="p-3 sm:p-5 overflow-x-auto"><SimRenderer context="gallery" key={selected.id} attrs={selected.attrs} idx={0}/></div>
        <section className="border-t border-slate-200 dark:border-neutral-800 px-4 py-4 sm:px-5">
          <h3 className="text-sm font-bold mb-3">Find this simulation in the lessons</h3>
          <ul className="space-y-2">{selected.sources.map((source,index)=><li key={index} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500"><span>{displayGrade(source.grade)} · Ch {Number(source.chapter)}</span><SourceLink source={source}/></li>)}</ul>
        </section>
      </>}
    </dialog>
  </main>;
}
