"use client";

import Link from "next/link";
import DashboardToolHeading from "@/components/dashboard/DashboardToolHeading";
import { ChevronDown, Timer } from "lucide-react";
import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { localStudyDate } from "@/lib/focus/clock";
import {
  getOrCreateGuestName,
  loadLocalGoals,
  logLocalSession,
  readLocalFocusState,
  saveLocalGoals,
  setLocalDailyTarget,
} from "@/lib/focus/localStore";
import { cycleDurations, FOCUS_ROOMS, getFocusRoom } from "@/lib/focus/rooms";
import {
  DEFAULT_DAILY_TARGET,
  FREE_TARGET_PRESETS,
  type FocusGoal,
  type FocusRoomId,
  type FocusStateSnapshot,
} from "@/lib/focus/types";
import PersonalFocusTimer from "./PersonalFocusTimer";
import GroupFocusRoom,{getGroupFocusInvite,hasPendingGroupFocusInvite} from "./GroupFocusRoom";
import type {CompletedFocusBlock} from "@/lib/focus/useDualFocusTimer";

type SessionUser = {
  id: string;
  name: string;
  email: string | null;
};

function FocusDisclosure({compact,title,children}: {compact:boolean;title:string;children:ReactNode}) {
  if (!compact) return <>{children}</>;
  return <details className="group rounded-xl border border-slate-200 dark:border-neutral-700"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}<ChevronDown size={15} aria-hidden className="shrink-0 text-slate-500 group-open:rotate-180"/></summary><div className="border-t border-slate-100 p-3 dark:border-neutral-800">{children}</div></details>;
}

function subscribeToNothing() {
  return () => {};
}

function emptyState(displayName: string): FocusStateSnapshot {
  return {
    persisted: false,
    isAuthenticated: false,
    isPro: false,
    displayName,
    dailyTargetMinutes: DEFAULT_DAILY_TARGET,
    todayMinutes: 0,
    todaySessions: 0,
    currentStreak: 0,
    remainingFreeSessions: null,
    history: [],
  };
}

export default function FocusRoomsClient({studyGrade,studyBoard}: {studyGrade?: "9th"|"10th"|"11th"|"12th";studyBoard?:string} = {}) {
  const scopedRoom = studyGrade === "11th" ? "fsc1" : studyGrade === "12th" ? "fsc2" : studyGrade ? "matric" : undefined;
  const [roomId, setRoomId] = useState<FocusRoomId>(scopedRoom ?? "stem");
  const room = getFocusRoom(roomId) ?? FOCUS_ROOMS[3];
  const [mode,setMode]=useState<"personal"|"shared">("personal");
  const [fullFocus, setFullFocus] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isPro, setIsPro] = useState(false);
  const [authReady,setAuthReady]=useState(false);
  const guestName = useSyncExternalStore(
    subscribeToNothing,
    getOrCreateGuestName,
    () => "Guest",
  );
  const [state, setState] = useState<FocusStateSnapshot>(emptyState("Guest"));
  const [usingFallback, setUsingFallback] = useState(true);
  const [goals, setGoals] = useState<FocusGoal[]>([]);
  const [goalDraft, setGoalDraft] = useState("");
  const [customTarget, setCustomTarget] = useState("75");
  const [notice, setNotice] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);
  const [pendingBlock,setPendingBlock]=useState<CompletedFocusBlock|null>(null);
  const loggingRef = useRef(false);

  const displayName = user?.name || guestName;
  const owner=user?.id??"guest";
  const ownerRef=useRef<string|null>(null);
  ownerRef.current=authReady?owner:null;
  const refreshState = useCallback(async () => {
    if(!authReady||ownerRef.current!==owner)return;
    const studyDate = localStudyDate();
    const local = readLocalFocusState({
      isAuthenticated: Boolean(user),
      isPro,
      displayName,
      accountId:user?.id,
    });

    if (!user) {
      setUsingFallback(true);
      setState(local);
      return;
    }

    try {
      const res = await fetch(`/api/focus/state?studyDate=${studyDate}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if(ownerRef.current!==owner)return;
      if (data?.state) {
        setUsingFallback(false);
        setState(data.state as FocusStateSnapshot);
      } else {
        setUsingFallback(true);
        setState(local);
      }
    } catch {
      if(ownerRef.current!==owner)return;
      setUsingFallback(true);
      setState(local);
    }

  }, [displayName, isPro, user,authReady,owner]);

  useEffect(() => {
    let cancelled = false;
    let requestVersion=0;
    const loadSession = async () => {
      const version=++requestVersion;
      ownerRef.current=null;setAuthReady(false);setGoals([]);setGoalDraft("");setState(emptyState("Guest"));setNotice(null);setPendingBlock(null);
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (cancelled||version!==requestVersion) return;
        if (!res.ok||!data)throw new Error("Unable to verify the current account.");
        if (data?.user) {
          setUser({
            id: data.user.id,
            name: data.user.name || "Learner",
            email: data.user.email ?? null,
          });
          setIsPro(Boolean(data.entitlements?.isPaid));
        } else {
          setUser(null);
          setIsPro(false);
        }
        setAuthReady(true);
      } catch {
        if (!cancelled&&version===requestVersion) {
          setUser(null);setIsPro(false);setNotice("Unable to verify the current account. Reload to use the timer.");
        }
      }
    };
    void loadSession();
    window.addEventListener("aiml_auth_changed", loadSession);
    return () => {
      cancelled = true;
      window.removeEventListener("aiml_auth_changed", loadSession);
    };
  }, []);

  useEffect(() => {
    if(!authReady)return;
    const handle = window.setTimeout(() => {
      if(ownerRef.current!==owner)return;
      setGoals(loadLocalGoals(roomId,user?.id));
      void refreshState();
    }, 0);
    return () => window.clearTimeout(handle);
  }, [refreshState, roomId,authReady,owner,user?.id]);

  const selectRoom=(nextRoomId:FocusRoomId)=>{setRoomId(nextRoomId);setGoals(authReady?loadLocalGoals(nextRoomId,user?.id):[]);};
  useEffect(()=>{if(getGroupFocusInvite(window.location.hash)||hasPendingGroupFocusInvite())setMode("shared");},[]);
  const completeSession=useCallback(async(block:CompletedFocusBlock)=>{
    if(loggingRef.current||!authReady||ownerRef.current!==owner)return;
    const key="toi-focus-receipt-v1:"+encodeURIComponent(user?.id??guestName)+":"+block.sessionId;
    let payload={roomId:block.roomId,cycleKind:block.cycleKind,studyDate:localStudyDate(new Date(block.completedAt)),goals,sessionId:block.sessionId};
    try{
      const prior=JSON.parse(localStorage.getItem(key)??"null");
      if(["cloud","local","rejected"].includes(prior?.status))return;
      if(prior?.payload)payload=prior.payload;
      localStorage.setItem(key,JSON.stringify({status:"pending",payload,block}));
    }catch{}
    const mark=(status:string)=>{try{localStorage.setItem(key,JSON.stringify({status,payload,block}));}catch{} if(status!=="pending"&&ownerRef.current===owner)setPendingBlock(current=>current?.sessionId===block.sessionId?null:current);};
    loggingRef.current=true;setLogging(true);setNotice(null);
    const recordLocal=()=>{
      const result=logLocalSession({...payload,focusMinutes:cycleDurations(block.cycleKind).focusMinutes,isPro,accountId:user?.id});
      if(!result.ok){if(ownerRef.current===owner)setNotice(result.error);return false;}return true;
    };
    try{
      if(user){
        let res:Response|null=null;
        try{res=await fetch("/api/focus/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});}catch{}
        const data=await res?.json().catch(()=>null);
        if(ownerRef.current!==owner){if(res?.ok&&data?.state){mark("cloud");recordLocal();}return;}
        if(res?.ok&&data?.state){mark("cloud");recordLocal();setState(data.state);setUsingFallback(false);setNotice("Focus block completed and saved.");}
        else if(res?.status===503&&data?.fallback===true){if(recordLocal()){mark("local");setUsingFallback(true);setState(readLocalFocusState({isAuthenticated:true,isPro,displayName,accountId:user?.id}));setNotice("Focus block saved on this device.");}}
        else if(!res||res.status>=500){setPendingBlock(block);setNotice("Your completed block is retained. Retry saving the same session when connected.");}
        else{mark("rejected");setNotice(data?.error||"The completed block could not be saved.");}
      }else if(recordLocal()){mark("local");setState(readLocalFocusState({isAuthenticated:false,isPro,displayName}));setNotice("Focus block completed and saved on this device.");}
    }finally{loggingRef.current=false;setLogging(false);}
  },[authReady,user,guestName,goals,isPro,displayName,owner]);
  useEffect(()=>{
    if(!authReady)return;
    try{
      const prefix="toi-focus-receipt-v1:"+encodeURIComponent(user?.id??guestName)+":";
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);if(!key?.startsWith(prefix))continue;
        const item=JSON.parse(localStorage.getItem(key)??"null");
        if(item?.status==="pending"&&item.block?.sessionId===item.payload?.sessionId&&Number.isSafeInteger(item.block.completedAt)){
          setPendingBlock(item.block);break;
        }
      }
    }catch{}
  },[authReady,user?.id,guestName]);


  const persistGoals = (next: FocusGoal[]) => {
    if(!authReady||ownerRef.current!==owner)return;
    setGoals(next);
    saveLocalGoals(roomId, next,user?.id);
  };

  const addGoal = () => {
    const text = goalDraft.trim();
    if (!text) return;
    persistGoals([
      ...goals,
      { id: `${Date.now()}`, text: text.slice(0, 160), done: false },
    ]);
    setGoalDraft("");
  };

  const saveTarget = async (minutes: number) => {
    if(!Number.isInteger(minutes)||minutes<15||minutes>240){setNotice("Daily target must be between 15 and 240 minutes.");return;}
    if(!authReady||ownerRef.current!==owner)return;
    setNotice(null);
    setLocalDailyTarget(minutes,user?.id);
    if (!user) {
      setState((current) => ({ ...current, dailyTargetMinutes: minutes }));
      return;
    }
    try {
      const res = await fetch("/api/focus/target", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyTargetMinutes: minutes }),
      });
      const data = await res.json().catch(() => null);
      if(ownerRef.current!==owner)return;
      if (!res.ok) {
        setNotice(data?.error || "Unable to save that target.");
        return;
      }
      await refreshState();
    } catch {
      if(ownerRef.current===owner)setState((current) => ({ ...current, dailyTargetMinutes: minutes }));
    }
  };

  const completedGoals = goals.filter((goal) => goal.done).length;
  const goalProgress = goals.length === 0 ? 0 : Math.round((completedGoals / goals.length) * 100);
  const targetProgress = Math.min(
    100,
    Math.round((state.todayMinutes / Math.max(state.dailyTargetMinutes, 1)) * 100),
  );

  const compact = Boolean(studyGrade);
  const dashboardMode = compact;
  const goalsPanel=(
<div className={dashboardMode ? "mt-4 border-t border-slate-100 pt-4 dark:border-neutral-800" : "mt-8"}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                  Session goals
                </h3>
                <span className="text-xs font-bold text-slate-500">{goalProgress}% complete</span>
              </div>
              <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                <div
                  className="h-full bg-[#00D2B4]"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
              <form
                className="flex min-w-0 gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  addGoal();
                }}
              >
                <input
                  aria-label="Session goal"
                  value={goalDraft}
                  onChange={(event) => {
                    setGoalDraft(event.target.value);
                  }}
                  placeholder='e.g. Finish Chapter 3 numericals'
                  className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#00D2B4] ${
                    "border-slate-200 bg-slate-50 dark:border-neutral-700 dark:bg-[#121212] dark:text-white"
                  }`}
                />
                <button
                  type="submit"
                  className={`shrink-0 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white`}
                >
                  Add
                </button>
              </form>
              <ul className="mt-3 space-y-2">
                {goals.length === 0 && (
                  <li className="text-xs text-slate-500">{dashboardMode ? "Add a goal for this focus block." : <>Add a quiet checklist for this sitting, such as “Revise Ohm&apos;s Law derivation”.</>}</li>
                )}
                {goals.map((goal) => (
                  <li key={goal.id}>
                    <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-100 px-3 py-2 text-sm dark:border-neutral-800">
                      <input
                        type="checkbox"
                        checked={goal.done}
                        onChange={() =>
                          persistGoals(
                            goals.map((item) =>
                              item.id === goal.id ? { ...item, done: !item.done } : item,
                            ),
                          )
                        }
                        className="mt-0.5"
                      />
                      <span className={goal.done ? "text-slate-400 line-through" : "text-slate-700 dark:text-slate-200"}>
                        {goal.text}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
  );
  const shell = (
    <div>
      {!studyGrade&&<section className="border-b border-slate-200/60 bg-[#f7f9fb] px-4 py-10 sm:px-6 sm:py-14 dark:border-neutral-800 dark:bg-[#000000]">
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">Study tools / Focus Room</p>
          <h1 className="mt-4 text-5xl font-black uppercase leading-[0.95] tracking-tighter text-[#0F172A] sm:text-7xl lg:text-8xl dark:text-white">Focus <span className="font-serif font-normal lowercase italic tracking-normal text-[#00A890] dark:text-[#00D2B4]">room.</span></h1>
          <p className="mt-2 text-2xl font-black uppercase tracking-tight text-slate-400 sm:text-4xl lg:text-5xl dark:text-slate-500">Study with purpose.</p>
          <div className="mt-6 grid grid-cols-1 items-end gap-4 border-t border-slate-200/60 pt-5 lg:grid-cols-12 lg:gap-8 dark:border-neutral-800">
            <p className="max-w-3xl text-base font-medium leading-snug text-slate-700 sm:text-lg lg:col-span-7 dark:text-slate-300">Build a focused study habit with a free private timer, session goals and daily progress. Premium hosts can create an invitation-only study room; signed-in friends can join for free.</p>
            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <a href="#focus-workspace" onClick={()=>setMode("personal")} className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:bg-white dark:text-slate-950">Open personal timer <span aria-hidden="true" className="font-mono text-[#00D2B4]">↓</span></a>
              <a href="#focus-workspace" onClick={()=>setMode("shared")} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0F172A] hover:border-[#00D2B4] focus-visible:outline-2 focus-visible:outline-[#00D2B4] dark:border-neutral-700 dark:bg-[#121212] dark:text-white">Private group study <span aria-hidden="true" className="font-mono text-[#00D2B4]">↓</span></a>
            </div>
          </div>
        </div>
      </section>}
      <div className={studyGrade ? "w-full" : "mx-auto max-w-7xl px-4 py-10 sm:px-6"}>

        {dashboardMode && <DashboardToolHeading title="Focus Rooms & Daily Streaks" description="Study privately for free, or invite friends into a private group room." />}

        {(notice||pendingBlock) && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            {notice??"A completed focus block is waiting to be saved."}
            {pendingBlock&&<button type="button" disabled={logging} onClick={()=>void completeSession(pendingBlock)} className="ml-3 rounded-lg border border-current px-3 py-1.5 font-semibold disabled:opacity-50">Retry save</button>}
          </div>
        )}

        {!compact && (
          <section id="focus-workspace" className="mb-6 scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]">
            <h2 className="text-sm font-extrabold text-[#0F172A] dark:text-white">Study context</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Choose what you are studying. This sets your personal timer context, not a public study hall.</p>
            <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4" role="group" aria-label="Study context">
              {FOCUS_ROOMS.map(item=>{
                const active=item.id===roomId;
                return <button key={item.id} type="button" aria-pressed={active} onClick={()=>selectRoom(item.id)} className={`min-w-0 rounded-lg border px-3 py-3 text-left text-xs font-bold transition-colors sm:text-sm ${active?"border-[#00D2B4] bg-teal-50 text-[#0F172A] dark:bg-teal-950 dark:text-white":"border-slate-200 bg-white text-slate-700 hover:border-teal-500 dark:border-neutral-700 dark:bg-[#121212] dark:text-slate-200"}`}>{item.groupLabel}</button>;
              })}
            </div>
          </section>
        )}

        <div className={`grid ${dashboardMode ? "min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]" : "gap-6"} ${dashboardMode ? "" : "xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]"}`}>
          <section className={dashboardMode ? "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "min-w-0 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-neutral-800 dark:bg-[#0d0d0d]"}>
            <div className="flex items-center justify-between gap-3"><div><p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><Timer size={14} aria-hidden/> Focus room</p><h2 className="mt-1 text-lg font-extrabold text-[#0F172A] dark:text-white">{studyGrade?room.title:room.groupLabel}</h2></div></div>
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-neutral-700 dark:bg-[#121212]">
              <button type="button" aria-pressed={mode==="personal"} onClick={()=>setMode("personal")} className={`rounded-lg px-3 py-2 text-sm font-bold ${mode==="personal"?"bg-[#0F172A] text-white":"text-slate-600 dark:text-slate-200"}`}>Personal timer</button>
              <button type="button" aria-pressed={mode==="shared"} onClick={()=>{setMode("shared");setFullFocus(false);}} className={`rounded-lg px-3 py-2 text-sm font-bold ${mode==="shared"?"bg-[#0F172A] text-white":"text-slate-600 dark:text-slate-200"}`}>Group study</button>
            </div>
            <PersonalFocusTimer owner={owner} roomId={roomId} scope={(studyGrade??"public")+":"+(studyBoard??"none")} defaultCycle={room.defaultCycle} contextTitle={studyGrade?undefined:room.groupLabel} ready={authReady} active={mode==="personal"} logging={logging} fullFocus={fullFocus} goalsPanel={goalsPanel} onFullFocus={()=>setFullFocus(v=>!v)} onComplete={block=>void completeSession(block)}/>
            {mode==="shared"&&<div className="mt-4"><GroupFocusRoom user={user} isPro={isPro} authReady={authReady}/></div>}
            {!fullFocus&&goalsPanel}
          </section>

            <aside className={dashboardMode ? "flex min-w-0 flex-col gap-3" : "space-y-6"}>
              <section className="order-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#0d0d0d]"><h3 className="text-sm font-black">Personal study privacy</h3><p className="mt-1 text-xs text-slate-500">Your personal timer and daily goals are not shown in a group room. Group participants see only the room activity you share.</p><Link href={studyGrade?"/dashboard/tools/ai-tutor":"/ai-tutor"} className="mt-3 inline-flex rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-neutral-700">Open AI Tutor</Link></section>
              <section className={dashboardMode ? "order-1 rounded-2xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]" : "rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#0d0d0d]"}>
                <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                  Daily focus goal
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {state.todayMinutes} / {state.dailyTargetMinutes} min today · streak{" "}
                  {state.currentStreak} day{state.currentStreak === 1 ? "" : "s"}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800">
                  <div className="h-full bg-[#00D2B4]" style={{ width: `${targetProgress}%` }} />
                </div>
                <div className={dashboardMode ? "mt-4" : ""}><FocusDisclosure compact={dashboardMode} title="Goal settings & history">
                <div className="mt-3 flex flex-wrap gap-2">
                  {FREE_TARGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => void saveTarget(preset)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        state.dailyTargetMinutes === preset
                          ? "bg-[#0F172A] text-white"
                          : "border border-slate-200 text-slate-600 dark:border-neutral-700 dark:text-slate-300"
                      }`}
                    >
                      {preset} min
                    </button>
                  ))}
                </div>
                <form
                    className="mt-3 flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void saveTarget(Number(customTarget));
                    }}
                  >
                    <input
                      type="number"
                      min={15}
                      max={240}
                      value={customTarget}
                      onChange={(event) => setCustomTarget(event.target.value)}
                      className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-[#121212] dark:text-white"
                    />
                    <button
                      type="submit"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-neutral-700"
                    >
                      Custom target
                    </button>
                  </form>
                  <p className="mt-3 text-xs text-slate-500">Personal focus blocks, custom goals and study history are free. Premium is only required to host private group rooms.</p>
                {!user && (
                  <p className="mt-2 text-xs text-slate-500">
                    Guests can try a session on this device.{" "}
                    <Link href={studyGrade ? "/login?redirect="+encodeURIComponent("/dashboard/tools/focus-rooms") : "/login?redirect=/focus-rooms"} className="font-bold underline">
                      Sign in
                    </Link>{" "}
                    to persist streaks.
                  </p>
                )}
                {usingFallback && user && (
                  <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                    Cloud streak tables are unavailable, so progress is saved on this device
                    until the migration is applied.
                  </p>
                )}
                <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto">
                  {state.history.map((row) => (
                    <li
                      key={row.studyDate}
                      className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
                    >
                      <span>{row.studyDate}</span>
                      <span>
                        {row.focusMinutes} min · {row.sessionsCompleted} blocks
                      </span>
                    </li>
                  ))}
                </ul>
                </FocusDisclosure></div>
              </section>

            </aside>
        </div>
      </div>
    </div>
  );

  return shell;
}
