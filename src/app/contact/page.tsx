import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Editorial Office",
  description:
    "Direct contact channels for Theory of Intelligence. Inquire about research collaborations, curriculum feedback, school integrations, or technical questions with founder Abdullah Shahbaz.",
  path: "/contact",
  keywords: ["Contact Theory of Intelligence", "Abdullah Shahbaz Email", "AI Education Collaboration"],
});

export default function ContactPage() {
  return (
    <div className="w-full bg-[#f7f9fb] text-slate-900 py-16 px-6">
      <div className="max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-14 shadow-xs">
        <header className="border-b border-slate-200/80 pb-8 mb-10">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            Direct Channels
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-2">
            Contact &amp; Editorial Office
          </h1>
          <p className="text-slate-600 mt-3 text-base">
            Have a mathematical derivation question, syllabus feedback, or interest in classroom integration? We read and reply to every thoughtful inquiry.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Email Channel */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold text-lg">
              ✉
            </div>
            <h2 className="text-lg font-bold text-slate-900">Direct Inquiries &amp; Feedback</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              For curriculum feedback, errata, research ideas, or direct questions to founder Abdullah Shahbaz:
            </p>
            <div className="pt-2">
              <a
                href="mailto:abdullah1shahbaz12@gmail.com"
                className="inline-flex items-center gap-2 font-mono text-xs font-bold text-teal-700 hover:text-teal-900 bg-white border border-slate-200 px-4 py-2 rounded-xl transition-all shadow-2xs hover:border-teal-500"
              >
                <span>abdullah1shahbaz12@gmail.com</span>
                <span>↗</span>
              </a>
            </div>
          </div>

          {/* Open Source Channel */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900/10 text-slate-900 flex items-center justify-center font-bold text-lg">
              ⌥
            </div>
            <h2 className="text-lg font-bold text-slate-900">Open-Source &amp; Contributions</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Report code issues, submit pull requests, or explore curriculum source files on GitHub:
            </p>
            <div className="pt-2">
              <a
                href="https://github.com/abdullah-shahbaz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs font-bold text-slate-900 bg-white border border-slate-200 px-4 py-2 rounded-xl transition-all shadow-2xs hover:border-slate-400"
              >
                <span>github.com/abdullah-shahbaz</span>
                <span>↗</span>
              </a>
            </div>
          </div>
        </div>

        {/* Academic Profile */}
        <section className="border-t border-slate-200/80 pt-8 space-y-4">
          <h2 className="text-base font-bold text-slate-900 uppercase font-mono tracking-wider text-xs text-slate-500">
            About the Founder
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-5 rounded-2xl bg-[#f7f9fb] border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-[#0F172A] text-white flex items-center justify-center font-black text-sm tracking-widest shrink-0">
              AS
            </div>
            <div className="space-y-1">
              <div className="font-bold text-slate-900 text-sm">
                Abdullah Shahbaz
              </div>
              <p className="text-xs text-slate-600 leading-normal">
                Theoretical Physics &amp; Applied Mathematics background. Founder and author of Theory of Intelligence, bridging continuous geometry, GPU systems architecture, and first-principles education.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
