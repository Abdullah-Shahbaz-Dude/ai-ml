import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for Theory of Intelligence (TOI). Clear disclosure of data practices, local storage, analytics, newsletter handling, and student privacy protections.",
  path: "/privacy",
  keywords: ["Privacy Policy", "Theory of Intelligence Privacy", "Data Protection", "GDPR"],
});

export default function PrivacyPolicyPage() {
  return (
    <div className="w-full bg-[#f7f9fb] text-slate-900 py-16 px-6">
      <div className="max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-14 shadow-xs">
        <header className="border-b border-slate-200/80 pb-8 mb-10">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            Trust &amp; Transparency
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-2">
            Privacy Policy
          </h1>
          <p className="text-sm font-mono text-slate-500 mt-2">
            Last updated: December 30, 2026 • Effective immediately
          </p>
        </header>

        <article className="space-y-8 text-slate-700 leading-relaxed text-sm sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Our Fundamental Commitment</h2>
            <p>
              Theory of Intelligence (&quot;TOI&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is an open-access first-principles STEM and AI education platform. We design our educational software to minimize data collection. We do not sell student data, we do not build advertising tracking profiles, and we believe educational resources should be freely accessible without tracking surveillance.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">2. Information We Collect</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Newsletter Subscriptions:</strong> If you voluntarily subscribe to our newsletter, we store your email address solely to deliver research articles, lab releases, and syllabus updates. You can unsubscribe at any time with one click.
              </li>
              <li>
                <strong>Client-Side Local Storage:</strong> Practice exercises, code runs, and interactive simulator states (e.g., Pyodide code snippets and WebGL simulator parameters) are processed locally in your browser memory and LocalStorage. They are not transmitted or stored on our servers.
              </li>
              <li>
                <strong>Aggregated Privacy-Centric Analytics:</strong> We collect non-personally identifiable diagnostic metrics (browser type, general country, visited lesson slugs) to identify server performance bottlenecks and improve curriculum quality.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. Third-Party Services &amp; AI In-Browser Execution</h2>
            <p>
              Our interactive Python sandbox uses <strong>Pyodide (WebAssembly)</strong>, meaning code runs directly on your computer&apos;s processor without sending your code to remote execution virtual machines.
            </p>
            <p>
              When interacting with the optional TOI AI Tutor, requests are sent to secured AI endpoints (Google Gemini API) to generate pedagogical answers. Conversations are not used for public model training.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">4. Cookies &amp; Tracking</h2>
            <p>
              We do not use advertising cookies. Functional cookies support site security and authentication. Adults may choose to allow optional Google Analytics for public learning pages. When enabled, Google Analytics uses cookies and pseudonymous identifiers to measure visits; it is not used for advertising or to send student names, account details, quiz answers, or form contents. Analytics is off unless you opt in. Visitors under 18 should decline. You may change your choice using Cookie preferences on this page at any time. For more information, see <a href="https://policies.google.com/technologies/partner-sites" className="text-teal-700 underline">how Google uses information from sites that use its services</a>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">5. Student &amp; Minor Privacy</h2>
            <p>
              Our board curriculum and STEM academy serve students across secondary and intermediate grades (Class 9th–12th). We do not collect names, school identities, or personal profiles from minor students.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">6. Contact Us</h2>
            <p>
              If you have any questions or data removal requests regarding this Privacy Policy, please contact us at:
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 space-y-1">
              <div>Theory of Intelligence</div>
              <div>Founder &amp; Lead Systems Researcher: Abdullah Shahbaz</div>
              <div>Email: <a href="mailto:abdullah1shahbaz12@gmail.com" className="text-teal-600 hover:underline">abdullah1shahbaz12@gmail.com</a></div>
              <div>Website: <Link href="/" className="text-teal-600 hover:underline">https://www.theoryofintelligence.com</Link></div>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
