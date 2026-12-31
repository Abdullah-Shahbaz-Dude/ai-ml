"use client";

import {useCallback,useEffect,useRef,useState} from "react";
import {createPersonalTimer,advancePersonalTimer,pausePersonalTimer,resetPersonalTimer,restorePersonalTimer,startPersonalTimer,startPersonalBreak,personalTimerKey,type PersonalTimerState} from "./personalTimer";
import {joinSharedNext,joinSharedRemaining,advanceSharedParticipation,restoreSharedParticipation,type SharedParticipation} from "./sharedParticipation";
import type {FocusCycleKind,FocusRoomId} from "./types";

export type FocusTimerMode = "personal"|"shared";
type Workspace = {mode:FocusTimerMode;personal:PersonalTimerState;sharedCycle:FocusCycleKind;shared:SharedParticipation|null};
export type CompletedFocusBlock = {sessionId:string;cycleKind:FocusCycleKind;roomId:FocusRoomId;completedAt:number};

function fresh(cycle:FocusCycleKind, now:number):Workspace {
  return {mode:"personal",personal:createPersonalTimer(cycle,now),sharedCycle:cycle,shared:null};
}
function read(key:string, now:number, cycle:FocusCycleKind, room:FocusRoomId):Workspace {
  try {
    const value=JSON.parse(localStorage.getItem(key)??"null") as Partial<Workspace>|null;
    if (!value) return fresh(cycle,now);
    const mode=value.mode==="shared"?"shared":"personal";
    const sharedCycle=value.sharedCycle==="deep"?"deep":"classic";
    let personal=restorePersonalTimer(value.personal,now,cycle);
    if(mode==="shared"&&personal.status==="running") personal=pausePersonalTimer(personal,now);
    const shared=restoreSharedParticipation(value.shared,now,sharedCycle,room);
    return {mode,personal,sharedCycle,shared:mode==="shared"||shared?.status==="completed"?shared:null};
  } catch {return fresh(cycle,now);}
}
function write(key:string,value:Workspace) {
  try { const json=JSON.stringify(value); if(localStorage.getItem(key)!==json)localStorage.setItem(key,json); } catch {}
}
function active(value:Workspace) {
  return value.mode==="personal" ? value.personal.status==="running" :
    !!value.shared&&["waiting","tracking","remaining"].includes(value.shared.status);
}
function activeKey(owner:string){return "toi-focus-active-workspace-v1:"+encodeURIComponent(owner);}

/** Keeps one credited timer per browser identity; its storage record is scoped to class/board and room. */
export function useDualFocusTimer({owner,roomId,scope,defaultCycle,ready,onComplete,onChime}:{
  owner:string;roomId:FocusRoomId;scope:string;defaultCycle:FocusCycleKind;ready:boolean;
  onComplete:(block:CompletedFocusBlock)=>void;onChime:()=>void;
}) {
  const key=personalTimerKey(owner,roomId,scope)+":workspace";
  const [state,setState]=useState<Workspace>(()=>fresh(defaultCycle,0));
  const [loadedKey,setLoadedKey]=useState("");
  const [nowMs,setNowMs]=useState<number|null>(null);
  const [timerNotice,setTimerNotice]=useState("");
  const current=useRef<Workspace>(state);
  const currentKey=useRef("");
  const callback=useRef({onComplete,onChime});callback.current={onComplete,onChime};
  const processed=useRef(new Set<string>());
  const priorTick=useRef<{wall:number;mono:number}|null>(null);

  const commit=useCallback((next:Workspace)=>{
    if(currentKey.current!==key)return;
    current.current=next;setState(next);write(key,next);
    try {
      const k=activeKey(owner);
      if(active(next))localStorage.setItem(k,key);
      else if(localStorage.getItem(k)===key)localStorage.removeItem(k);
    } catch {}
  },[key,owner]);

  useEffect(()=>{
    if(!ready)return;
    const now=Date.now();
    let next=read(key,now,defaultCycle,roomId);
    try {
      const controlling=localStorage.getItem(activeKey(owner));
      if(active(next)&&controlling&&controlling!==key)next={...next,personal:pausePersonalTimer(next.personal,now),shared:next.shared?.status==="completed"?next.shared:null};
    } catch {}
    currentKey.current=key;current.current=next;setState(next);setLoadedKey(key);
    setNowMs(now);priorTick.current=null;write(key,next);
    // A previously active timer elsewhere is never credited in this scope.
    const sync=(event:StorageEvent)=>{
      if(event.key!==key||currentKey.current!==key)return;
      const value=read(key,Date.now(),defaultCycle,roomId);
      current.current=value;setState(value);
    };
    window.addEventListener("storage",sync);
    return()=>{currentKey.current="";window.removeEventListener("storage",sync);};
  },[ready,key,defaultCycle,roomId,owner]);

  const claim=useCallback((now:number)=>{
    try {
      const k=activeKey(owner),previous=localStorage.getItem(k);
      if(previous&&previous!==key){
        const old=JSON.parse(localStorage.getItem(previous)??"null") as Workspace|null;
        if(old?.personal){
          const timer=restorePersonalTimer(old.personal,now,old.personal.cycle);
          write(previous,{...old,personal:pausePersonalTimer(timer,now),shared:old.shared?.status==="completed"?old.shared:null});
        }
        setTimerNotice("Your other running timer was paused before starting this one.");
      }
      localStorage.setItem(k,key);
    } catch {}
  },[key,owner]);

  useEffect(()=>{
    if(!ready||loadedKey!==key)return;
    const tick=()=>{
      if(currentKey.current!==key)return;
      const now=Date.now(),mono=performance.now(),previous=priorTick.current;
      setNowMs(now);priorTick.current={wall:now,mono};
      const value=current.current;
      try {
        const controlling=localStorage.getItem(activeKey(owner));
        if(active(value)&&controlling&&controlling!==key){
          commit({...value,personal:pausePersonalTimer(value.personal,previous?.wall??now),shared:value.shared?.status==="completed"?value.shared:null});
          setTimerNotice("Another timer is active. This timer was paused.");return;
        }
      } catch {}
      // Detect a wall-clock adjustment while this page is observing the timer.
      // A suspended laptop or abrupt clock jump does not manufacture study time.
      const jump=previous&&(now<previous.wall||Math.abs((now-previous.wall)-(mono-previous.mono))>5_000);
      if(jump&&active(value)){
        if(value.mode==="personal"){
          commit({...value,personal:pausePersonalTimer(value.personal,previous.wall)});
        }else commit({...value,shared:null});
        setTimerNotice("The device clock changed or was suspended. Your active timer was stopped safely.");
        return;
      }
      if(value.mode==="personal"&&value.personal.status==="running"){
        const next=advancePersonalTimer(value.personal,now);
        if(next.status!==value.personal.status||now-value.personal.lastUpdatedAt>=5_000){
          if(next.status==="complete")callback.current.onChime();
          commit({...value,personal:next});
        }
      }else if(value.mode==="shared"&&value.shared){
        const next=advanceSharedParticipation(value.shared,now);
        if(next.status!==value.shared.status||now-value.shared.lastObservedAt>=5_000){
          if(next.status==="completed")callback.current.onChime();
          commit({...value,shared:next});
        }
      }
    };
    tick();const timer=window.setInterval(tick,250);
    return()=>window.clearInterval(timer);
  },[loadedKey,key,commit,owner,ready]);

  useEffect(()=>{
    if(!ready||loadedKey!==key)return;
    const complete=(id:string,cycleKind:FocusCycleKind,completedAt:number)=>{
      if(processed.current.has(id))return;
      // Ignore a stale tab whose workspace has already been replaced.
      let persisted:Workspace|null=null;
      try{persisted=JSON.parse(localStorage.getItem(key)??"null");}catch{}
      if(persisted&&persisted.personal.sessionId!==id&&persisted.shared?.sessionId!==id)return;
      processed.current.add(id);callback.current.onComplete({sessionId:id,cycleKind,roomId,completedAt});
    };
    if(state.personal.status==="complete"&&state.personal.phase==="focus"&&state.personal.sessionId&&state.personal.completedAt!==null){
      complete(state.personal.sessionId,state.personal.cycle,state.personal.completedAt);
    }
    if(state.shared?.status==="completed")complete(state.shared.sessionId,state.shared.cycle,state.shared.endAt);
  },[state.personal,state.shared,loadedKey,key,roomId,ready]);

  const command=(fn:(value:Workspace,now:number)=>Workspace,shouldClaim=false)=>{
    if(!ready||loadedKey!==key)return;
    const run=()=>{
      if(currentKey.current!==key)return;
      const now=Date.now();
      // Serialize same-origin starts when Web Locks is available.
      const latest=read(key,now,defaultCycle,roomId);
      const value=current.current;
      const chosen=latest.personal.sessionId!==value.personal.sessionId||latest.mode!==value.mode||
        latest.personal.status!==value.personal.status||latest.shared?.sessionId!==value.shared?.sessionId?latest:value;
      if(shouldClaim)claim(now);
      commit(fn(chosen,now));
    };
    if(typeof navigator!=="undefined"&&navigator.locks)void navigator.locks.request(activeKey(owner),run);
    else run();
  };

  const setMode=(mode:FocusTimerMode)=>command((v,now)=>{
    if(v.mode===mode)return v;
    setTimerNotice(mode==="shared"&&v.personal.status==="running"?"Personal timer paused. Resume it when you return.":mode==="personal"&&v.shared&&["waiting","tracking","remaining"].includes(v.shared.status)?"Shared participation ended without credit.":"");
    return {...v,mode,personal:mode==="shared"?pausePersonalTimer(v.personal,now):v.personal,shared:v.shared?.status==="completed"?v.shared:null};
  });
  const setCycle=(cycle:FocusCycleKind)=>command((v,now)=>{
    if(v.mode==="shared"){setTimerNotice("");return {...v,sharedCycle:cycle,shared:null};}
    if(v.personal.status==="running"||v.personal.status==="paused")return v;
    setTimerNotice("");return {...v,personal:resetPersonalTimer(cycle,now)};
  });
  const start=()=>command((v,now)=>({...v,personal:startPersonalTimer(v.personal,now,v.personal.status==="paused"?undefined:crypto.randomUUID())}),true);
  const pause=()=>command((v,now)=>({...v,personal:pausePersonalTimer(v.personal,now)}));
  const reset=()=>command((v,now)=>({...v,personal:resetPersonalTimer(v.personal.cycle,now)}));
  const startBreak=()=>command((v,now)=>({...v,personal:startPersonalBreak(v.personal,now)}),true);
  const joinNext=()=>command((v,now)=>({...v,shared:joinSharedNext(v.sharedCycle,roomId,now,crypto.randomUUID())}),true);
  const joinRemaining=()=>command((v,now)=>({...v,shared:joinSharedRemaining(v.sharedCycle,roomId,now)}),true);
  const cancelShared=()=>command(v=>({...v,shared:null}));

  const personal=nowMs===null?state.personal:advancePersonalTimer(state.personal,nowMs);
  return {mode:state.mode,personal,sharedCycle:state.sharedCycle,shared:state.shared,nowMs,ready:ready&&loadedKey===key,timerNotice,setMode,setCycle,start,pause,reset,startBreak,joinNext,joinRemaining,cancelShared};
}
