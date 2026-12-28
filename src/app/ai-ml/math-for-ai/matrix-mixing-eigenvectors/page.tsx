import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Matrix Mixing & Eigenvectors Interactive Simulation",
  description:
    "Interactive visualization of symmetric linear transformations, matrix mixing, and eigenvector alignment.",
  path: "/ai-ml/math-for-ai/matrix-mixing-eigenvectors",
  canonicalPath: "/ai-lab/linear-algebra/matrix/mixing-eigenvectors",
  noIndex: true,
});

export default function MatrixMixingEigenvectorsPage() {
  return (
    <section className="space-y-4">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-600">
          Learn / Math for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Matrix mixing &amp; eigenvectors (interactive)
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          This is your original `matrix.html` embedded as a demo. Move the
          sliders to see how a symmetric matrix stretches space and how
          eigenvectors align with the ellipse axes.
        </p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-lg shadow-slate-200/60">
        <div className="aspect-[16/11] w-full overflow-hidden rounded-xl border border-slate-200 bg-black">
          <iframe
            src="/demos/matrix.html"
            title="Matrix Mixing & Eigenvectors"
            className="h-full w-full"
          />
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          Tip: set mixing <b className="text-slate-700">b</b> → 0 to watch the
          mixing disappear.
        </p>
      </div>
    </section>
  );
}

