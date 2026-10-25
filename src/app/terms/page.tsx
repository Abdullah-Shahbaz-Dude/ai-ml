import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service for Theory of Intelligence (TOI). Open access terms, educational fair use, intellectual property, and community guidelines.",
  path: "/terms",
  keywords: ["Terms of Service", "TOI Terms", "Educational Fair Use", "Open Source Education"],
});

export default function TermsOfServicePage() {
  return (
    <div className="w-full bg-[#f7f9fb] text-slate-900 py-16 px-6">
      <div className="max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-14 shadow-xs">
        <header className="border-b border-slate-200/80 pb-8 mb-10">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            Platform Guidelines
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-2">
            Terms of Service
          </h1>
          <p className="text-sm font-mono text-slate-500 mt-2">
            Last updated: October 25, 2026 • Effective immediately
          </p>
        </header>

        <article className="space-y-8 text-slate-700 leading-relaxed text-sm sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using Theory of Intelligence (&quot;TOI&quot;, &quot;the Platform&quot;), accessible via <Link href="/" className="text-teal-600 hover:underline">theoryofintelligence.com</Link>, you agree to comply with and be bound by these Terms of Service. If you disagree with any part of these terms, you may discontinue use of the platform.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">2. Educational &amp; Open Access Purpose</h2>
            <p>
              Theory of Intelligence is established as an open-access pedagogical initiative. All interactive GPU labs, continuous physics derivations, mathematical notes, and board curriculum materials are provided freely for personal study, student preparation, classroom instruction, and research.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. Intellectual Property &amp; Code Usage</h2>
            <p>
              Tutorial text, pedagogical explanations, original derivations, interactive simulator engines, and Pyodide test fixtures created by Theory of Intelligence are copyrighted with all rights reserved unless explicitly open-sourced under the MIT license on our GitHub repository.
            </p>
            <p>
              Code snippets provided within lessons and practice challenges may be freely copied, modified, and integrated into your personal, academic, or commercial machine learning projects without restriction.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">4. Third-Party Citations &amp; Curricula</h2>
            <p>
              Textbook references and pairing schemes for Federal Board (FBISE) and Punjab Textbook Board (PCTB) are formulated in accordance with fair educational use. We cite official academic syllabi to assist students in mastering required student learning outcomes (SLOs).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">5. Disclaimer of Warranties</h2>
            <p>
              While we exercise rigorous mathematical verification across all derivations and simulators, educational materials are provided on an &quot;as is&quot; and &quot;as available&quot; basis without warranties of any kind.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">6. Contact Information</h2>
            <p>
              For legal inquiries or permission requests:
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 space-y-1">
              <div>Theory of Intelligence</div>
              <div>Contact: <a href="mailto:abdullah1shahbaz12@gmail.com" className="text-teal-600 hover:underline">abdullah1shahbaz12@gmail.com</a></div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
