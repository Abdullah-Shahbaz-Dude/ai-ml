import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import NewsletterRequestForm from "@/components/NewsletterRequestForm";

export const metadata: Metadata = buildPageMetadata({
  title: "First-Principles AI & STEM Newsletter",
  description:
    "Request future notes on vectors, gradients, continuous physics, first-principles machine learning, and platform updates from Theory of Intelligence.",
  path: "/newsletter",
});

export default function NewsletterPage() {
  const topics = [
    "Starting from vectors",
    "Dot product as projection",
    "Chain rule and gradients",
  ];

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Newsletter
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          Planned short notes on what I learned, what I built, and what I’m thinking about next.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <h2 className="text-sm font-semibold text-slate-900">Request newsletter updates</h2>
        <p className="mt-1 text-sm text-slate-600">
          Share your email to request future issues when available.
        </p>
        <div className="mt-3">
          <NewsletterRequestForm variant="newsletter" />
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-slate-900">Planned topics</h2>
        <ul className="space-y-2">
          {topics.map((topic) => (
            <li
              key={topic}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
            >
              <div className="flex items-center justify-between gap-2">
                <span>{topic}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

