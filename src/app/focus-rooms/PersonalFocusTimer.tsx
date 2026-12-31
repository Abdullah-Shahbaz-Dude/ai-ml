"use client";

import {useEffect,useState,type ReactNode} from "react";
import {Maximize2,Timer} from "lucide-react";
import {formatClock} from "@/lib/focus/clock";
import {cycleDurations,getFocusRoom} from "@/lib/focus/rooms";
import {useDualFocusTimer,type CompletedFocusBlock} from "@/lib/focus/useDualFocusTimer";
import TimerOnlyOverlay from "./TimerOnlyOverlay";
import {playFocusChime} from "@/lib/focus/chime";
import type {FocusCycleKind,FocusRoomId} from "@/lib/focus/types";

type Props={
 owner:string;roomId:FocusRoomId;scope:string;defaultCycle:FocusCycleKind;contextTitle?:string;ready:boolean;
 active:boolean;logging:boolean;fullFocus:boolean;goalsPanel?:ReactNode;onFullFocus:()=>void;onComplete:(block:CompletedFocusBlock)=>void;
};

export default function PersonalFocusTimer({owner,roomId,scope,defaultCycle,contextTitle,ready,active,logging,fullFocus,goalsPanel,onFullFocus,onComplete}:Props){
 const [sound,setSound]=useState(true);
 const [resetPending,setResetPending]=useState(false);
 const timer=useDualFocusTimer({owner,roomId,scope,defaultCycle,ready,onComplete,onChime:()=>{if(sound)playFocusChime();}});
 const {personal}=timer;
 const durations=cycleDurations(personal.cycle);
 const progress=1-personal.remainingMs/((personal.phase==="focus"?durations.focusMinutes:durations.breakMinutes)*60_000);
 useEffect(()=>{
   if(!timer.ready)return;
   if((!active||!fullFocus)&&personal.status==="running")timer.pause();
   if(active&&timer.mode!=="personal")timer.setMode("personal");
 },[active,fullFocus,timer.ready,timer.mode,personal.status]); // mode changes are user-driven; callbacks use latest persisted state.
 if(!active)return null;
 return <div className="mt-4">
   <div className="flex items-center justify-between gap-3">
     <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><Timer size={14} aria-hidden/> Personal study</p>
     <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">Free · Private</span>
   </div>
   {timer.timerNotice&&<p className="mt-3 text-xs text-amber-700 dark:text-amber-300" role="status">{timer.timerNotice}</p>}
   <div className="flex flex-col items-center py-4 sm:py-5">
     <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#0F766E] dark:text-[#00D2B4]">{!timer.ready?"Loading timer":personal.status==="idle"?"Ready to start":personal.status==="complete"?(personal.phase==="focus"?"Focus complete":"Break complete"):personal.status==="paused"?"Paused":personal.phase==="focus"?"Personal focus":"Personal break"}</div>
     <div className="mt-3 font-mono text-6xl font-black tracking-tight text-[#0F172A] dark:text-white sm:text-8xl" role="timer">{timer.ready?formatClock(personal.remainingMs):"--:--"}</div>
     <p className="mt-3 text-center text-xs text-slate-500">{durations.focusMinutes} min focus · {durations.breakMinutes} min break · Your own timer</p>
     <div className="mt-5 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-800"><div className="h-full rounded-full bg-[#00D2B4] transition-[width] duration-300" style={{width:`${Math.max(0,Math.min(100,Math.round(progress*100)))}%`}}/></div>
   </div>
   <div className="mb-3 flex justify-center">
     <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-neutral-700 dark:bg-[#121212]" aria-label="Focus timer length">
       {(["classic","deep"] as const).map(mode=><button type="button" key={mode} aria-pressed={personal.cycle===mode} disabled={!timer.ready||personal.status==="running"||personal.status==="paused"||logging} onClick={()=>timer.setCycle(mode)} className={`rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-60 ${personal.cycle===mode?"bg-[#0F172A] text-white":"text-slate-600 hover:text-teal-700 dark:text-slate-300"}`}>{mode==="classic"?"25 / 5 min":"50 / 10 min"}</button>)}
     </div>
   </div>
   <div className="flex flex-wrap items-center justify-center gap-2">
     <button type="button" disabled={!timer.ready||logging} onClick={()=>{setResetPending(false);timer.start();onFullFocus();}} className="rounded-xl bg-[#00D2B4] px-4 py-2 text-sm font-black text-[#0F172A] disabled:opacity-60"><span className="inline-flex items-center gap-2"><Maximize2 size={15}/>{personal.status==="paused"?"Continue focus":personal.status==="complete"?"Start next focus block":"Enter focus mode"}</span></button>
     {personal.status==="complete"&&personal.phase==="focus"&&<button disabled={logging} type="button" onClick={()=>{timer.startBreak();onFullFocus();}} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-neutral-700">Start {durations.breakMinutes} min break</button>}
     <button disabled={!timer.ready||personal.status==="idle"||logging} type="button" onClick={()=>{if(personal.status==="running"||personal.status==="paused")setResetPending(true);else timer.reset();}} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold disabled:opacity-50 dark:border-neutral-700">Reset</button>
   </div>
   {resetPending&&<div role="alert" className="mt-3 rounded-xl border border-amber-200 p-3 text-sm">Reset this unfinished block? It will not count toward progress.<div className="mt-2 flex gap-2"><button onClick={()=>{timer.reset();setResetPending(false);}} className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-white">Reset block</button><button onClick={()=>setResetPending(false)} className="px-3 py-1.5">Cancel</button></div></div>}
   <p className="mt-3 text-center text-xs text-slate-500">{logging?"Saving completed block…":"Enter focus mode to begin. Exiting pauses your timer; only completed study blocks count toward progress."}</p>
   <div className="mt-3 text-center"><button type="button" aria-pressed={sound} aria-label="Play a sound when study or break ends" onClick={()=>setSound(v=>!v)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold dark:border-neutral-700">Timer sound: {sound?"On":"Off"}</button></div>
   {fullFocus&&<TimerOnlyOverlay title={contextTitle??getFocusRoom(roomId)?.title??"Personal focus"} subtitle="Personal study" phase={personal.status==="complete"?"Block complete":personal.status==="paused"?"Paused":personal.status==="idle"?"Ready to start":personal.phase==="focus"?"Focus block":"Short break"} time={timer.ready?formatClock(personal.remainingMs):"--:--"} detail={`${durations.focusMinutes} min focus · ${durations.breakMinutes} min break · Your timer`} progress={progress} sound={sound} onSound={()=>setSound(v=>!v)} onExit={()=>{if(personal.status==="running")timer.pause();onFullFocus();}}>{goalsPanel}</TimerOnlyOverlay>}
 </div>;
}
