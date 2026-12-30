import type { ReactNode } from "react";

function Block({ className = "" }: { className?: string }) {
  return <div className={`rounded-md bg-slate-200/80 dark:bg-slate-700/70 ${className}`} />;
}

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">{children}</div>;
}

export default function PageSkeleton({ variant = "page", label = "Loading content" }: { variant?: "page" | "dashboard" | "article" | "report"; label?: string }) {
  if (variant === "article") return <div role="status" aria-label={label} aria-busy="true" className="space-y-5 py-4 motion-safe:animate-pulse"><div aria-hidden="true" className="space-y-4"><Block className="h-7 w-2/5" />{[96, 91, 80, 95, 68].map((_,i) => <Block key={i} className="h-3.5" />)}<Block className="h-36 w-full rounded-xl" /><Block className="h-4 w-4/5" /><Block className="h-4 w-3/5" /></div></div>;
  return <section role="status" aria-label={label} aria-busy="true" className="min-h-[55vh] bg-slate-50/70 dark:bg-slate-950/60">
    <div aria-hidden="true" className={`mx-auto flex gap-6 px-4 py-8 sm:px-6 motion-safe:animate-pulse ${variant === "report" ? "max-w-3xl" : "max-w-7xl"}`}>
      {variant === "dashboard" && <aside className="hidden w-52 shrink-0 space-y-4 rounded-xl border border-slate-200 bg-white p-4 lg:block dark:border-slate-800 dark:bg-slate-900"><Block className="h-12 w-full" />{Array.from({length:5},(_,i)=><Block key={i} className="h-7 w-4/5" />)}</aside>}
      <div className="min-w-0 flex-1 space-y-6">
        <div className="flex items-center gap-4"><span className="h-10 w-10 rounded-xl bg-teal-100 dark:bg-teal-900" /><div className="flex-1 space-y-2"><Block className="h-7 w-2/5 max-w-80" /><Block className="h-3.5 w-3/5 max-w-96" /></div></div>
        <Card><div className="space-y-4"><Block className="h-5 w-1/3" /><Block className="h-4 w-3/4" /><Block className="h-10 w-36 rounded-xl" /></div></Card>
        <div className="grid gap-4 sm:grid-cols-3">{Array.from({length:3},(_,i)=><Card key={i}><Block className="mb-3 h-9 w-9 rounded-xl" /><Block className="mb-2 h-5 w-3/4" /><Block className="h-3 w-1/2" /></Card>)}</div>
        <Card><div className="space-y-4"><Block className="h-5 w-1/3" />{Array.from({length:3},(_,i)=><Block key={i} className="h-10 w-full" />)}</div></Card>
      </div>
    </div>
  </section>;
}
