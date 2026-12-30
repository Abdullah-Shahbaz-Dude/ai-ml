import type { ReactNode } from "react";
export default function DashboardToolHeading({title,description,actions}: {title:string;description?:string;actions?:ReactNode}) {
  return <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
    <div><h1 className="text-2xl font-black tracking-tight sm:text-3xl text-slate-900 dark:text-slate-100">{title}</h1>{description && <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">{description}</p>}</div>
    {actions&&<div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </header>;
}
