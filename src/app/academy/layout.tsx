import Link from "next/link";

export default function AcademyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 bg-[#f7f9fb] sm:-mt-12">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/academy"
              className="flex items-center gap-2 text-sm font-bold tracking-tight text-indigo-800"
            >
              <span className="material-symbols-outlined text-[20px] leading-none">
                school
              </span>
              <span>Accedmy</span>
            </Link>
          </div>
          <nav className="hidden items-center gap-6 sm:flex">
            <div className="relative group">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-indigo-800"
              >
                <span>Matric</span>
                <span className="material-symbols-outlined text-[18px] leading-none">
                  expand_more
                </span>
              </button>
              <div className="invisible absolute right-0 top-full z-50 mt-0 w-44 rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.10)] opacity-0 transition group-hover:visible group-hover:opacity-100">
                <Link
                  href="/academy/9th"
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                >
                  9th
                </Link>
                <Link
                  href="/academy/10th"
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                >
                  10th
                </Link>
              </div>
            </div>

            <div className="relative group">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-indigo-800"
              >
                <span>FSc / ICS</span>
                <span className="material-symbols-outlined text-[18px] leading-none">
                  expand_more
                </span>
              </button>
              <div className="invisible absolute right-0 top-full z-50 mt-0 w-44 rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_10px_24px_rgba(15,23,42,0.10)] opacity-0 transition group-hover:visible group-hover:opacity-100">
                <Link
                  href="/academy/11th"
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                >
                  11th
                </Link>
                <Link
                  href="/academy/12th"
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
                >
                  12th
                </Link>
              </div>
            </div>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-12">{children}</main>
    </div>
  );
}
