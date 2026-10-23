import Link from "next/link";

export default function AcademyHomePage() {
  return (
    <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen -mt-10 -mb-10 overflow-x-hidden sm:-mt-12 sm:-mb-12">
      <main className="relative">
        <section className="relative flex min-h-[93vh] flex-col items-center justify-center overflow-hidden bg-slate-50 py-12 md:h-[93vh] md:py-0">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-slate-50 to-fuchsia-50" />
          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <h1 className="mb-6 text-4xl font-semibold leading-none tracking-tight text-slate-900 sm:text-6xl md:mb-8 md:text-8xl">
              Master the{" "}
              <span className="italic font-serif text-indigo-600">Theory</span>{" "}
              of Academics.
            </h1>
            <h1 className="mx-auto mt-10 max-w-2xl text-base font-bold leading-relaxed text-indigo-900 sm:text-xl md:mt-20 md:text-2xl">
              Explore Academic Paths
            </h1>
          </div>

          <div className="relative z-10 mx-auto mt-10 w-full max-w-7xl px-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 md:grid-cols-8">
              <Link
                href="/academy/9th"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(37,99,235,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-100 text-blue-600">
                    <span className="material-symbols-outlined text-[20px]">
                      auto_stories
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      9th
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Physics · Math · Chemistry
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/academy/10th"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(16,185,129,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100 text-emerald-600">
                    <span className="material-symbols-outlined text-[20px]">
                      school
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      10th
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Board Prep · Past Papers
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/academy/11th"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(99,102,241,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-100 text-indigo-600">
                    <span className="material-symbols-outlined text-[20px]">
                      menu_book
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      11th
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Theory · Solved Exercises
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/academy/12th"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(34,197,94,0.18)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-green-200 bg-green-100 text-green-600">
                    <span className="material-symbols-outlined text-[20px]">
                      workspace_premium
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      12th
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600">
                      Final Revision · Key Topics
                    </div>
                  </div>
                </div>
              </Link>

              <Link
                href="/academy/exam-prep"
                className="group relative flex aspect-square flex-col overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(245,158,11,0.22)] active:translate-y-0"
              >
                <div className="absolute inset-0 bg-black/0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <div className="mb-6 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-300 bg-amber-100 text-amber-700">
                    <span className="material-symbols-outlined text-[20px]">
                      fact_check
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="text-[12px] font-semibold text-slate-900">
                      Exam Prep
                    </div>
                    <div className="text-[10px] font-semibold text-amber-700">
                      MCQs · Guess Papers
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
