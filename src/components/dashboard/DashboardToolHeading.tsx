import type { ReactNode } from "react";

/** Shared dashboard heading; follows the student Overview's spacing and type. */
export default function DashboardToolHeading({
  title, description, actions, illustration, eyebrow = "Student launchpad", inFlow = false,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  illustration?: ReactNode;
  eyebrow?: string;
  inFlow?: boolean;
}) {
  const heading = <>
        <p className="font-sans text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">{eyebrow}</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>}
      </>;
  return (
    <header className={`${inFlow ? "" : "mb-5 "}flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between`}>
      {illustration
        ? <div className="flex min-w-0 items-center gap-3 sm:gap-4"><div className="min-w-0 flex-1">{heading}</div>{illustration}</div>
        : <div className="min-w-0">{heading}</div>}
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
