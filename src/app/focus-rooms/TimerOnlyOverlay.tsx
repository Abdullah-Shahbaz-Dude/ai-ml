"use client";

import {useEffect,useRef,type ReactNode} from "react";
import {createPortal} from "react-dom";

type Props={
 title:string;subtitle:string;phase:string;time:string;detail:string;progress:number;
 sound:boolean;onSound:()=>void;onExit:()=>void;actionLabel?:string;onAction?:()=>void;
 actionDisabled?:boolean;actionPressed?:boolean;children?:ReactNode;
};

/** Distraction-free timer card matching the original Focus Room's presentation. */
export default function TimerOnlyOverlay({title,subtitle,phase,time,detail,progress,sound,onSound,onExit,actionLabel,onAction,actionDisabled,actionPressed,children}:Props){
 const dialog=useRef<HTMLDialogElement>(null);
 const exitButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   const node=dialog.current;if(!node)return;
   const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
   const overflow=document.body.style.overflow;document.body.style.overflow="hidden";
   if(!node.open)node.showModal();exitButton.current?.focus({preventScroll:true});
   return()=>{if(node.open)node.close();document.body.style.overflow=overflow;previous?.focus({preventScroll:true});};
 },[]);
 const secondary="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold text-[#0F172A] hover:border-teal-500 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100";
 return createPortal(
   <dialog ref={dialog} aria-label="Distraction-free focus timer" onCancel={event=>{event.preventDefault();onExit();}}
     className="fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-[#0b1220] p-0 text-[#0F172A] backdrop:bg-[#0b1220]">
       <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9">
         <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-neutral-700 dark:bg-[#121b2b] dark:text-white">
           <header className="flex flex-wrap items-center justify-between gap-2">
             <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{subtitle}</p><h2 className="mt-1 text-xl font-black sm:text-2xl">{title}</h2></div>
             <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Focus mode</span>
           </header>
           <div className="flex flex-col items-center py-8 sm:py-12">
             <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#0F766E] dark:text-[#00D2B4]">{phase}</p>
             <div role="timer" aria-label="Time remaining" className="mt-3 max-w-full font-mono text-[clamp(3.5rem,13vw,6.5rem)] font-black leading-none tracking-tight tabular-nums">{time}</div>
             <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400 sm:text-sm">{detail}</p>
             <div className="mt-5 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700" aria-hidden="true"><div className="h-full rounded-full bg-[#00D2B4]" style={{width:`${Math.max(0,Math.min(100,progress*100))}%`}}/></div>
             <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
               <button type="button" aria-pressed={sound} aria-label="Play a sound when study or break ends" onClick={onSound} className={secondary}>Timer sound: {sound?"On":"Off"}</button>
               <button ref={exitButton} type="button" onClick={onExit} className="rounded-xl bg-[#00D2B4] px-4 py-2.5 text-sm font-extrabold text-[#0F172A] hover:bg-[#00BCA2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600">Exit Focus</button>
               {actionLabel&&onAction&&<button type="button" onClick={onAction} disabled={actionDisabled} aria-pressed={actionPressed} className={secondary}>{actionLabel}</button>}
             </div>
           </div>
           {children}
         </section>
       </div>
   </dialog>,document.body);
}
