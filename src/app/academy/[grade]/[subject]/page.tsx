import Link from "next/link";

type Props = {
  params: Promise<{ grade: string; subject: string }>;
};

export default async function AcademySubjectPage({ params }: Props) {
  const { grade, subject } = await params;

  const title = `${grade.toUpperCase()} · ${subject
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ")}`;

  return (
    <div className="py-6">
      <div className="mb-10">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400">
          <Link href="/academy" className="hover:text-indigo-600 transition-colors">
            Academy
          </Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <Link
            href={`/academy/${grade}`}
            className="text-indigo-700 hover:text-indigo-900 transition-colors"
          >
            {grade}
          </Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-indigo-700">{subject}</span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          Content will appear here.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
        Coming soon.
      </div>
    </div>
  );
}
