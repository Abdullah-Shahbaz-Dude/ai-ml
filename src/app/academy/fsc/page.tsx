import Link from "next/link";

export default function FscPage() {
  return (
    <div className="py-6">
      <div className="mb-10">
        <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-slate-400">
          <Link href="/academy" className="hover:text-indigo-600 transition-colors">
            Accedmy
          </Link>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-indigo-700">FSc / ICS</span>
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          FSc / ICS
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
          Choose a subject to view theory and solved book questions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { href: "/academy/fsc/physics", label: "Physics" },
          { href: "/academy/fsc/math", label: "Math" },
          { href: "/academy/fsc/chemistry", label: "Chemistry" },
          { href: "/academy/fsc/computer-science", label: "Computer Science (ICS)" },
        ].map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-5 text-sm font-semibold text-slate-800 shadow-[0_10px_24px_rgba(15,23,42,0.06)] hover:border-indigo-200 hover:text-indigo-800"
          >
            {s.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
