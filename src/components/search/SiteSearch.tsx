"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {createPortal} from "react-dom";
import {ArrowUpRight, BookOpen, Clock, FileText, GraduationCap, Search, Sparkles, Timer, X} from "lucide-react";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {prepareSearchIndex,searchSite,type SearchEntry} from "@/lib/search/siteSearch";
import {resolveSearchHref} from "@/lib/search/dashboardSearch";
import type {StudyScope} from "@/lib/dashboard/toolRoutes";

const INDEX_PATH="/site-search-index.json";
let indexRequest:Promise<SearchEntry[]>|null=null;

// The public index is generated at build time. Nothing is fetched on page
// load, and a tab shares one successful request across searches/navigation.
function loadIndex():Promise<SearchEntry[]> {
  if(indexRequest)return indexRequest;
  indexRequest=fetch(INDEX_PATH,{credentials:"omit"})
    .then(async res=>{
      if(!res.ok)throw new Error("Search index unavailable");
      const json:unknown=await res.json();
      if(!Array.isArray(json))throw new Error("Invalid search index");
      const entries=json.filter((item):item is SearchEntry=>Array.isArray(item)&&item.length>=4&&
        item.every(v=>typeof v==="string")&&item[0].startsWith("/")&&!item[0].startsWith("//")&&
        !item[0].includes("\\")&&!/^\/(?:dashboard|account|api|preview)(?:\/|$)/.test(item[0]));
      // Prepare once after opening, before reporting the search ready. Yield
      // to the visible loading state first; typing thereafter uses the cache.
      await new Promise<void>(resolve=>setTimeout(resolve,0));
      prepareSearchIndex(entries);
      return entries;
    }).catch(error=>{indexRequest=null;throw error;});
  return indexRequest;
}

const KIND_LABEL:Record<string,string>={
  page:"Website",subject:"Subject",chapter:"Chapter",lesson:"Lesson",question:"Question",
  part:"Question part",theory:"Theory",paper:"Mock paper",lab:"Interactive lab",
  practice:"Practice",concept:"Concept",blog:"Article"
};
const FILTERS=[
  {id:"all",label:"All"},
  {id:"learn",label:"Lessons & subjects"},
  {id:"questions",label:"Questions & practice"},
  {id:"papers",label:"Mock papers"},
  {id:"tools",label:"Website & tools"}
] as const;
type CategoryFilter=(typeof FILTERS)[number]["id"];
function searchCategory(kind:string):Exclude<CategoryFilter,"all">{
  if(["lesson","subject","chapter","concept"].includes(kind))return "learn";
  if(["question","part","theory","practice"].includes(kind))return "questions";
  if(kind==="paper")return "papers";
  return "tools";
}
const SUGGESTIONS=["Class 11 physics measurement","Partial fractions 5.2","Linear regression","Matric computer paper","Focus room"];

// A public tab can remember searches during that browser session, but
// dashboard searches never enter browser storage. Auth changes clear the
// public tab history as well; neither history is sent to the server.
const RECENT_KEY="toi-site-search-recent-v1";
const RECENT_LIMIT=6;
const WORDS=/[\p{L}\p{N}]+(?:\.\d+)?/gu;
const IGNORED_WORDS=new Set(["a","an","the","and","or","of","to","in","on","for","with","from","by","at","is","are","what","how","please","show","me","find","about"]);
const ALIASES:Record<string,string[]>={
  ml:["machine","learning"],ai:["artificial","intelligence"],cs:["computer","science"],
  math:["maths","mathematics"],maths:["math","mathematics"],mathematics:["math","maths"],
};
function cleanWord(value:string){return value.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}

export function splitHighlightedText(text:string,query:string):{text:string;matched:boolean}[]{
  const queryWords=(query.slice(0,300).match(WORDS)??[]).map(cleanWord).filter(word=>!IGNORED_WORDS.has(word));
  const terms=new Set<string>();
  for(const word of queryWords){
    terms.add(word);
    for(const alias of ALIASES[word]??[])terms.add(alias);
    const classNumber=word.match(/^(?:class|grade)(9|10|11|12)(?:th)?$/)?.[1];
    if(classNumber){terms.add("class");terms.add("grade");terms.add(classNumber);}
    const questionNumber=word.match(/^q(\d+)$/)?.[1];
    if(questionNumber){terms.add("question");terms.add(questionNumber);}
  }
  const last=queryWords.at(-1)??"";
  const prefix=last.length>=3&&/^\p{L}+$/u.test(last)?last:"";
  const parts:{text:string;matched:boolean}[]=[];
  let cursor=0;
  for(const match of text.matchAll(WORDS)){
    const start=match.index??0;
    if(start>cursor)parts.push({text:text.slice(cursor,start),matched:false});
    const value=match[0],word=cleanWord(value);
    const matched=terms.has(word)||Boolean(prefix&&word.startsWith(prefix))||
      (word.length>=3&&terms.has(word+"s"))||(word.endsWith("s")&&terms.has(word.slice(0,-1)));
    parts.push({text:value,matched});cursor=start+value.length;
  }
  if(cursor<text.length)parts.push({text:text.slice(cursor),matched:false});
  return parts;
}
function Highlight({text,query}:{text:string;query:string}){
  return <>{splitHighlightedText(text,query).map((part,index)=>part.matched?
    <span key={index} className="rounded-sm bg-teal-100 font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-200">{part.text}</span>:part.text)}</>;
}

export function addRecentSearch(history:readonly string[],query:string):string[]{
  const value=query.trim().replace(/\s+/g," ").slice(0,120);
  if(!value)return [...history];
  return [value,...history.filter(item=>item.toLowerCase()!==value.toLowerCase())].slice(0,RECENT_LIMIT);
}
export function parseRecentSearches(raw:string|null):string[]{
  if(!raw)return [];
  try{
    const data:unknown=JSON.parse(raw);
    if(!Array.isArray(data))return [];
    return data.slice(0,RECENT_LIMIT).filter((item):item is string=>typeof item==="string")
      .reduceRight<string[]>((items,item)=>addRecentSearch(items,item),[]);
  }catch{return [];}
}
const SHORTCUTS:{entry:SearchEntry;icon:typeof BookOpen;detail:string}[]=[
  {entry:["/academy","STEM Academy","page","Textbook lessons"],icon:GraduationCap,detail:"Classes 9–12"},
  {entry:["/academy/exam-prep/mock-papers","Mock papers","page","Board exam preparation"],icon:FileText,detail:"Practice papers"},
  {entry:["/ai-ml","AI & ML Academy","page","AI curriculum"],icon:BookOpen,detail:"Learn AI and ML"},
  {entry:["/focus-rooms","Focus Room","page","Study tools"],icon:Timer,detail:"Study timer"},
  {entry:["/test-session","Board Test Session","page","Exam practice"],icon:Clock,detail:"Timed practice"},
  {entry:["/ai-tutor","AI Tutor","page","Learning assistant"],icon:Sparkles,detail:"Ask a question"},
];


export default function SiteSearch({hiddenTrigger=false,dashboard=false,scope}:{hiddenTrigger?:boolean;dashboard?:boolean;scope?:StudyScope}){
  const router=useRouter();
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const [entries,setEntries]=useState<SearchEntry[]|null>(null);
  const [failed,setFailed]=useState(false);
  const [retry,setRetry]=useState(0);
  const [limit,setLimit]=useState(12);
  const [filter,setFilter]=useState<CategoryFilter>("all");
  const [active,setActive]=useState(-1);
  const historyContext=dashboard?`dashboard:${scope?.grade??"none"}:${scope?.board??"none"}`:"public";
  const [history,setHistory]=useState<{context:string;items:string[]}>({context:historyContext,items:[]});
  const recent=history.context===historyContext?history.items:[];
  const trigger=useRef<HTMLButtonElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const panel=useRef<HTMLDivElement>(null);
  const previousFocus=useRef<HTMLElement|null>(null);
  const resultList=useRef<HTMLDivElement>(null);
  const ranked=useMemo(()=>entries?searchSite(entries,query,entries.length,{preferredGrade:scope?.grade}):{results:[],total:0},[entries,query,scope?.grade]);
  const categoryCounts=useMemo(()=>{
    const counts:Record<CategoryFilter,number>={all:ranked.total,learn:0,questions:0,papers:0,tools:0};
    for(const item of ranked.results)counts[searchCategory(item[2])]++;
    return counts;
  },[ranked]);
  const filtered=useMemo(()=>filter==="all"?ranked.results:ranked.results.filter(item=>searchCategory(item[2])===filter),[ranked,filter]);
  const total=filtered.length;
  const results=useMemo(()=>filtered.slice(0,limit),[filtered,limit]);

  const openSearch=useCallback(()=>{
    previousFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    if(!dashboard){
      try{setHistory({context:historyContext,items:parseRecentSearches(sessionStorage.getItem(RECENT_KEY))});}catch{}
    }
    setOpen(true);
  },[dashboard,historyContext]);
  function rememberQuery(){
    if(!query.trim())return;
    const next=addRecentSearch(recent,query);
    setHistory({context:historyContext,items:next});
    if(!dashboard){try{sessionStorage.setItem(RECENT_KEY,JSON.stringify(next));}catch{}}
  }
  function clearHistory(){
    setHistory({context:historyContext,items:[]});
    if(!dashboard){try{sessionStorage.removeItem(RECENT_KEY);}catch{}}
    input.current?.focus();
  }
  function finishNavigation(remember:boolean){
    if(remember)rememberQuery();
    closeSearch(false);setQuery("");setLimit(12);setFilter("all");
  }
  const closeSearch=useCallback((restore=true)=>{
    setOpen(false);setActive(-1);
    if(restore)requestAnimationFrame(()=>{(trigger.current??previousFocus.current)?.focus({preventScroll:true});});
  },[]);
  function navigate(entry:SearchEntry){
    finishNavigation(true);router.push(resolveSearchHref(entry,scope).href);
  }
  function changeQuery(value:string){
    setQuery(value);setLimit(12);setFilter("all");setActive(-1);resultList.current?.scrollTo({top:0});
  }

  useEffect(()=>{
    // After a scope change, discard the prior in-memory history rather
    // than allowing it to reappear when returning to an earlier class.
    const handle=window.setTimeout(()=>setHistory(current=>current.context===historyContext?current:{context:historyContext,items:[]}),0);
    return()=>window.clearTimeout(handle);
  },[historyContext]);

  useEffect(()=>{
    const resetHistory=()=>{
      try{sessionStorage.removeItem(RECENT_KEY);}catch{}
      setHistory({context:historyContext,items:[]});setQuery("");setActive(-1);setOpen(false);
    };
    window.addEventListener("aiml_auth_changed",resetHistory);
    return()=>window.removeEventListener("aiml_auth_changed",resetHistory);
  },[historyContext]);

  useEffect(()=>{
    if(!open||entries)return;
    let canceled=false;
    loadIndex().then(items=>{if(!canceled){setEntries(items);setFailed(false);}})
      .catch(()=>{if(!canceled)setFailed(true);});
    return()=>{canceled=true;};
  },[open,entries,retry]);

  useEffect(()=>{
    if(!open)return;
    const frame=requestAnimationFrame(()=>input.current?.focus({preventScroll:true}));
    return()=>cancelAnimationFrame(frame);
  },[open]);

  useEffect(()=>{
    const handler=(event:KeyboardEvent)=>{
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();
        if(!open)openSearch();else input.current?.focus({preventScroll:true});
      }else if(open&&event.key==="Escape"){
        event.preventDefault();closeSearch();
      }
    };
    document.addEventListener("keydown",handler);
    return()=>document.removeEventListener("keydown",handler);
  },[open,openSearch,closeSearch]);

  useEffect(()=>{
    if(!open)return;
    const handle=(event:PointerEvent)=>{
      if(!panel.current?.contains(event.target as Node)&&!trigger.current?.contains(event.target as Node))closeSearch(false);
    };
    document.addEventListener("pointerdown",handle);
    return()=>document.removeEventListener("pointerdown",handle);
  },[open,closeSearch]);

  useEffect(()=>{
    if(active>=0&&active<results.length){
      document.getElementById("site-search-result-"+active)?.scrollIntoView({block:"nearest"});
    }
  },[active,results.length]);

  const overlay=open&&typeof document!=="undefined"?createPortal(
    <div ref={panel} role="dialog" aria-label="Search the website"
      className={`fixed z-[70] ${dashboard?"top-[3.2rem]":"top-[4.2rem]"} inset-x-3 mx-auto sm:inset-x-auto sm:right-6 sm:w-[34rem] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#121212] ${hiddenTrigger?"sm:right-auto sm:left-1/2 sm:-translate-x-1/2":""}`}>
      <div className="flex items-center gap-2 border-b border-slate-200 p-3 dark:border-neutral-800">
        <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-[#0F766E] dark:text-[#00D2B4]"/>
        <input ref={input} type="search" role="combobox" aria-label="Search the entire website" aria-expanded="true"
          aria-controls={total>0?"site-search-results":undefined} aria-autocomplete="list" aria-activedescendant={active>=0&&active<results.length?"site-search-result-"+active:undefined}
          value={query} onChange={e=>changeQuery(e.target.value)} placeholder="Search lessons, exams, tools..."
          onKeyDown={e=>{
            if(e.key==="ArrowDown"&&results.length){e.preventDefault();setActive(a=>(a+1)%results.length);}
            else if(e.key==="ArrowUp"&&results.length){e.preventDefault();setActive(a=>a<=0?results.length-1:a-1);}
            else if(e.key==="Enter"&&results.length){e.preventDefault();navigate(results[Math.max(0,active)]??results[0]);}
          }}
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none dark:text-white"/>
        <button type="button" aria-label="Close search" onClick={()=>closeSearch()} className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800"><X aria-hidden className="h-4 w-4"/></button>
      </div>
      {scope&&<p className="px-4 py-1.5 border-b border-slate-100 text-[11px] font-medium text-slate-500 dark:border-neutral-800 dark:text-slate-400">Class {scope.grade.replace("th","")} · {scope.board==="fbise"?"FBISE":"Punjab BISE"} prioritized. Your class opens in the study workspace.</p>}
      {query.trim()&&ranked.total>0&&<div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 px-3 py-2 dark:border-neutral-800" role="group" aria-label="Filter search results">
        {FILTERS.filter(item=>categoryCounts[item.id]>0).map(item=><button key={item.id} type="button" aria-pressed={filter===item.id}
          onClick={()=>{setFilter(item.id);setLimit(12);setActive(-1);resultList.current?.scrollTo({top:0});}}
          className={`shrink-0 rounded-full border px-2.5 py-1 whitespace-nowrap text-[11px] font-semibold ${filter===item.id?"border-[#00D2B4] bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200":"border-slate-200 text-slate-600 hover:border-teal-500 dark:border-neutral-700 dark:text-slate-300"}`}>{item.label}</button>)}
      </div>}
      <div ref={resultList} className="max-h-[min(30rem,60vh)] overflow-y-auto">
        {!query.trim()?<div className="p-4 space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Search all published lessons, questions, mock papers and tools.</p>
            <p className="mt-1 text-xs text-slate-500">Try a class, subject, topic or question number.</p>
          </div>
          <section aria-label="Search shortcuts">
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Quick links</h3>
            <div className="grid grid-cols-2 gap-2">
              {SHORTCUTS.map(({entry,icon:Icon,detail})=>{
                const destination=resolveSearchHref(entry,scope);
                return <Link key={entry[0]} href={destination.href} prefetch={false} onClick={()=>finishNavigation(false)}
                  className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-left hover:border-teal-500 hover:bg-teal-50/50 focus-visible:outline-2 focus-visible:outline-teal-500 dark:border-neutral-700 dark:hover:bg-teal-950/30">
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-700 dark:text-teal-300"/>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words text-xs font-bold text-slate-800 dark:text-slate-100">{entry[1]}</span>
                    <span className="block text-[10px] text-slate-500 dark:text-slate-400">{destination.native?"In workspace":detail}</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" className="hidden h-3 w-3 shrink-0 text-slate-400 sm:block"/>
                </Link>;
              })}
            </div>
          </section>
          {recent.length>0&&<section aria-label="Recent searches">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Recent searches</h3>
              <button type="button" onClick={clearHistory} className="text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300">Clear History</button>
            </div>
            <div className="space-y-1">
              {recent.map(text=><button key={text} type="button" onClick={()=>{changeQuery(text);input.current?.focus();}}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-neutral-800">
                <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-400"/><span className="min-w-0 break-words">{text}</span>
              </button>)}
            </div>
            <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">{dashboard?"Only this open workspace":"Only this browser tab"} · Not synced to your account</p>
          </section>}
          <section aria-label="Suggested searches">
            <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Try searching</h3>
            <div className="flex flex-wrap gap-2">{SUGGESTIONS.map(text=><button type="button" key={text} onClick={()=>{changeQuery(text);input.current?.focus();}} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:border-[#00D2B4] dark:border-neutral-700 dark:text-slate-200">{text}</button>)}</div>
          </section>
          {failed&&!entries?<p role="alert" className="text-xs text-slate-500">Search index unavailable. <button onClick={()=>{setFailed(false);setRetry(n=>n+1);}} type="button" className="font-bold text-teal-700 underline dark:text-teal-300">Retry</button></p>:
          !entries?<p role="status" className="text-xs text-slate-500">Loading the website search…</p>:null}
        </div>:failed&&!entries?<div role="alert" className="p-4 text-center text-sm text-slate-600 dark:text-slate-300">Search is temporarily unavailable. <button onClick={()=>{setFailed(false);setRetry(n=>n+1);}} type="button" className="font-bold text-teal-700 underline dark:text-teal-300">Retry</button></div>:
        !entries?<p role="status" className="p-4 text-center text-sm text-slate-500">Loading the website search…</p>:total===0?<div role="status" className="p-5 text-center text-sm text-slate-500"><p>No matching results for “{query}”.</p><p className="mt-1 text-xs">Try a class, subject, chapter, or a shorter topic name.</p></div>:
        <>
          <div role="status" aria-live="polite" className="border-b border-slate-100 px-4 py-2 text-xs text-slate-500 dark:border-neutral-800">{total.toLocaleString()} {total===1?"result":"results"}{filter!=="all"?` of ${ranked.total.toLocaleString()}`:""}{total>results.length?` · Showing ${results.length}`:""}</div>
          <div role="listbox" id="site-search-results" aria-label="Search results">{results.map((entry,index)=>{
            const [url,title,kind,context,description]=entry;
            const destination=resolveSearchHref(entry,scope);
            return <Link id={"site-search-result-"+index} key={url} href={destination.href} prefetch={false} role="option" aria-selected={active===index}
              onClick={()=>finishNavigation(true)}
              onMouseMove={()=>setActive(index)}
              className={`block border-b border-slate-100 px-4 py-3 last:border-b-0 dark:border-neutral-800 ${active===index?"bg-teal-50 dark:bg-teal-950/40":"hover:bg-slate-50 dark:hover:bg-neutral-800"}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="break-words text-sm font-bold text-slate-900 dark:text-white"><Highlight text={title} query={query}/></div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-[#CCFBF1] px-2 py-0.5 font-bold text-[#0F766E] dark:bg-teal-950 dark:text-teal-300">{KIND_LABEL[kind]??kind}</span>
                    {context&&<span className="min-w-0 break-words text-slate-500 dark:text-slate-400"><Highlight text={context} query={query}/></span>}
                    {destination.native&&<span className="rounded border border-teal-200 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700 dark:border-teal-800 dark:text-teal-300">In workspace</span>}
                  </div>
                  {description&&<p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300"><Highlight text={description} query={query}/></p>}
                </div>
                <span aria-hidden="true" className="shrink-0 text-slate-400">→</span>
              </div>
            </Link>;
          })}</div>
          {total>results.length&&limit<96&&<div className="border-t border-slate-100 p-3 text-center dark:border-neutral-800"><button type="button" onClick={()=>setLimit(n=>Math.min(96,n+12))} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-teal-700 hover:border-[#00D2B4] dark:border-neutral-700 dark:text-teal-300">Show more results</button></div>}
          {total>results.length&&limit>=96&&<p className="p-3 text-center text-xs text-slate-500">Narrow your search for more precise results.</p>}
        </>}
      </div>
      <p className="hidden border-t border-slate-100 px-3 py-2 text-right text-[10px] text-slate-500 sm:block dark:border-neutral-800">↑ ↓ Navigate · Enter Open · Esc Close</p>
    </div>,document.body):null;

  return <>
    {!hiddenTrigger&&<div className="shrink-0"><button ref={trigger} type="button" aria-label="Search site" aria-expanded={open} onClick={()=>open?closeSearch():openSearch()}
      className={`flex shrink-0 items-center justify-center gap-2 border border-slate-200/90 bg-white text-slate-600 transition-colors hover:border-[#00D2B4] hover:text-[#0F766E] focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:border-[#27272A] dark:bg-[#121212] dark:text-slate-200 cursor-pointer ${dashboard?"h-8 w-8 rounded-lg sm:w-auto sm:px-2.5":"h-9 w-9 rounded-full sm:h-10 sm:w-10 xl:w-auto xl:px-2.5"}`}>
      <Search aria-hidden="true" className="h-4 w-4 shrink-0"/><span className={`whitespace-nowrap text-xs font-semibold hidden ${dashboard?"sm:inline":"xl:inline"}`}>Search</span>
    </button></div>}
    {overlay}
  </>;
}
