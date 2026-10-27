import Link from "next/link";
import type { Metadata } from "next";
import PageHero, { PAGE_BODY } from "@/components/PageHero";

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
    <>
      <PageHero
        eyebrow={<>Error 404 • Coordinate Not Found</>}
        title="Lost in the"
        accent="loss surface?"
        subtitle={
          <>
            The mathematical trajectory you requested has moved or doesn’t exist.
            Let&apos;s guide you back to foundational principles.
          </>
        }
        actions={
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl bg-[#0F172A] px-7 py-4 text-sm font-bold text-white transition-all hover:bg-[#1E293B] hover:shadow-lg hover:shadow-slate-900/15 active:scale-95"
          >
            <span>Return to Homepage</span>
            <span className="text-[#00D2B4] font-mono text-sm">→</span>
          </Link>
        }
      />
      <div className={`${PAGE_BODY} flex-1 selection:bg-[#CCFBF1] selection:text-[#0F766E]`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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

      </div>
    </>
  );
}
