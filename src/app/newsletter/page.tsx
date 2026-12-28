import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "First-Principles AI & STEM Newsletter",
  description:
    "Weekly notes on vectors, gradients, continuous physics, first-principles machine learning, and platform updates from Theory of Intelligence.",
  path: "/newsletter",
});

export default function NewsletterPage() {
  const issues = [
    { title: "Issue #1 — Starting from vectors", date: "2026-03-16" },
    { title: "Issue #2 — Dot product as projection", date: "2026-03-23" },
    { title: "Issue #3 — Chain rule and gradients", date: "2026-03-30" },
  ];

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Newsletter
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          A short weekly (or biweekly) note: what I learned, what I built, and
          what I’m thinking about next.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <h2 className="text-sm font-semibold text-slate-900">Sign up</h2>
        <p className="mt-1 text-sm text-slate-600">
          Wire this to your provider later (Buttondown/Mailchimp/custom API).
        </p>
        <form className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            placeholder="you@email.com"
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="button"
            className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100"
          >
            Subscribe
          </button>
        </form>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">Latest issues</h2>
        <ul className="space-y-2">
          {issues.map((i) => (
            <li
              key={i.title}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
            >
              <div className="flex items-center justify-between gap-2">
                <span>{i.title}</span>
                <span className="text-[11px] text-slate-400">{i.date}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

