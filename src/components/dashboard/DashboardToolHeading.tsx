import type { ReactNode } from "react";

/** Shared dashboard heading; follows the student Overview's spacing and type. */
export default function DashboardToolHeading({
  title, description, actions, eyebrow = "Student launchpad", inFlow = false,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: string;
  inFlow?: boolean;
}) {
  return (
    <header className={`${inFlow ? "" : "mb-5 "}flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between`}>
      <div className="min-w-0">
        <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">{eyebrow}</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
