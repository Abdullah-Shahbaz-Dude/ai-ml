import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Now – Current Research & Writing Focus",
  description:
    "What Abdullah Shahbaz and Theory of Intelligence are currently researching, building, and writing across physics, math, and AI.",
  path: "/now",
});

export default function NowPage() {
  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
        Now
      </h1>
      <p className="max-w-2xl text-sm text-slate-600">
        March 2026 — Currently in Stage 1 (Math Foundations). Writing the vectors
        post and polishing the matrix mixing demo page. Next up: dot product,
        chain rule, and then the gradient descent series.
      </p>
    </section>
  );
}

