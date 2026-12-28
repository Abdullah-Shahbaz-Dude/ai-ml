import Link from "next/link";

export default function ToolPreviewPage({
  eyebrow,
  title,
  description,
  primaryHref,
  primaryLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0F766E] dark:text-[#00D2B4]">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-3xl font-black text-[#0F172A] dark:text-white sm:text-4xl">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={primaryHref}
          className="rounded-xl bg-[#0F172A] px-4 py-2 text-sm font-bold text-white dark:bg-[#00D2B4] dark:text-[#0F172A]"
        >
          {primaryLabel}
        </Link>
        <Link
          href="/dashboard"
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-[#0F172A] dark:border-neutral-700 dark:text-white"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
