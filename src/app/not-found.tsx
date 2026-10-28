import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found (404) | Theory of Intelligence",
  description:
    "The requested page could not be found. Explore our AI curriculum, 33+ interactive labs, STEM academy, or practice arena.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="w-full flex-1 min-h-[70vh] flex items-center justify-center bg-[#f7f9fb] px-6 py-20 text-center selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      <div className="max-w-xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-widest text-[#00D2B4] shadow-xs">
          <span>Error 404</span>
          <span className="text-slate-300">•</span>
          <span>Coordinate Not Found</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#0F172A]">
            Lost in the Loss Surface?
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mx-auto">
            The mathematical trajectory you requested has moved or doesn’t exist.
            Let&apos;s guide you back to foundational principles.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto text-left pt-2">
          <Link
            href="/ai-ml"
            className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#00D2B4] hover:shadow-md"
          >
            <div className="text-xs font-mono font-bold text-[#00D2B4] uppercase tracking-wider mb-1">
              Curriculum
            </div>
            <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#00D2B4] transition-colors">
              AI &amp; ML Tracks →
            </div>
          </Link>

          <Link
            href="/ai-lab"
            className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#00D2B4] hover:shadow-md"
          >
            <div className="text-xs font-mono font-bold text-[#00D2B4] uppercase tracking-wider mb-1">
              Interactive
            </div>
            <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#00D2B4] transition-colors">
              33+ 3D GPU Labs →
            </div>
          </Link>

          <Link
            href="/academy"
            className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#00D2B4] hover:shadow-md"
          >
            <div className="text-xs font-mono font-bold text-[#00D2B4] uppercase tracking-wider mb-1">
              Foundations
            </div>
            <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#00D2B4] transition-colors">
              STEM Academy →
            </div>
          </Link>

          <Link
            href="/practice"
            className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#00D2B4] hover:shadow-md"
          >
            <div className="text-xs font-mono font-bold text-[#00D2B4] uppercase tracking-wider mb-1">
              In-Browser
            </div>
            <div className="text-sm font-bold text-[#0F172A] group-hover:text-[#00D2B4] transition-colors">
              Practice Arena →
            </div>
          </Link>
        </div>

        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3 text-xs font-mono font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition-all shadow-sm"
          >
            <span>Return to Homepage</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
