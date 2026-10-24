import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Intermediate / FSc & ICS (11th & 12th Class) | FirstPrinciplesAI",
  description:
    "Complete Intermediate higher secondary curriculum across Class 11th and Class 12th for Pre-Engineering and ICS with solved textbook exercises, calculus, and board prep.",
};

export default function FscPage() {
  return (
    <div className="w-full bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E] pb-24">
      <section className="border-b border-slate-200/60 bg-white px-6 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">
            <Link href="/academy" className="hover:text-[#0F172A] transition-colors">
              Academy
            </Link>
            <span>/</span>
            <span className="text-[#00D2B4]">Intermediate</span>
          </div>

          <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1 rounded-full bg-[#E6FAF7] border border-[#B3F2E9] text-xs font-mono font-bold text-[#00A890]">
            <span className="w-2 h-2 rounded-full bg-[#00D2B4]" />
            <span>HIGHER SECONDARY SCHOOL CERTIFICATE (HSSC) • FSC & ICS</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-[#0F172A] tracking-tight uppercase">
            Intermediate / FSc & ICS Curriculum Hub
          </h1>
          <p className="mt-4 max-w-3xl text-base sm:text-lg text-slate-600 leading-relaxed font-sans">
            The launching pad for engineering, computing, and machine learning. In-depth curriculum coverage of
            vectors, mechanics, calculus, electromagnetism, database normalization, and C/C++ programming for Federal Board (FBISE)
            and all Punjab Boards.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-12 sm:pt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Class 11th Card */}
          <div className="group rounded-3xl border border-slate-200/70 bg-white p-8 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-300 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-[#00A890] px-3 py-1 rounded-full bg-[#E6FAF7] border border-[#B3F2E9]">
                  PART I • GRADE 11
                </span>
                <span className="font-mono text-3xl font-black text-slate-200 group-hover:text-slate-400 transition-colors">
                  11
                </span>
              </div>
              <h2 className="text-2xl font-black text-[#0F172A] tracking-tight group-hover:text-[#00D2B4] transition-colors">
                Class 11th (HSSC Part I)
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Vectors & equilibrium, work-energy theorems, rotational motion, matrices, sequences & series, and software engineering life cycle models.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Physics (11 Chapters)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Math (14 Chapters)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Computer (6 Chapters)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Chemistry (16 Chapters)</span>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link
                href="/academy?grade=11th"
                className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] px-5 py-3.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B]"
              >
                <span>Enter 11th Class Hub</span>
                <span className="font-mono text-sm text-[#00D2B4] group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>

          {/* Class 12th Card */}
          <div className="group rounded-3xl border border-slate-200/70 bg-white p-8 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-300 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-xs font-bold text-[#00A890] px-3 py-1 rounded-full bg-[#E6FAF7] border border-[#B3F2E9]">
                  PART II • GRADE 12
                </span>
                <span className="font-mono text-3xl font-black text-slate-200 group-hover:text-slate-400 transition-colors">
                  12
                </span>
              </div>
              <h2 className="text-2xl font-black text-[#0F172A] tracking-tight group-hover:text-[#00D2B4] transition-colors">
                Class 12th (HSSC Part II)
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Calculus limits, differentiation, integration, analytical geometry, electrostatics, electromagnetism, and relational database systems.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-slate-500">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Physics (10 Chapters)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Math (7 Chapters)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Computer (14 Chapters)</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100">Chemistry (16 Chapters)</span>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link
                href="/academy?grade=12th"
                className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F172A] px-5 py-3.5 text-xs font-bold text-white transition-all hover:bg-[#1E293B]"
              >
                <span>Enter 12th Class Hub</span>
                <span className="font-mono text-sm text-[#00D2B4] group-hover:translate-x-1 transition-transform">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
