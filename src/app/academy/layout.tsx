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
              href="/"
              className="flex items-center gap-2 text-sm font-bold tracking-tight text-indigo-800"
            >
              <span className="material-symbols-outlined text-[20px] leading-none">
                school
              </span>
              <span>Accedmy</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <span className="material-symbols-outlined text-[18px] leading-none">
                home
              </span>
              <span className="hidden sm:inline">Home</span>
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <span className="material-symbols-outlined text-[18px] leading-none">
                arrow_back
              </span>
              <span className="hidden sm:inline">Back</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-12">{children}</main>
    </div>
  );
}
