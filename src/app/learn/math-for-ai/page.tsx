import { Suspense } from "react";
import { getAllMathForAiTopics } from "@/lib/content/mathForAi";
import MathForAiContent from "./MathForAiContent";

export default async function MathForAiPage() {
  const topics = getAllMathForAiTopics();
  const showMatrixDemo = true;

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-300/80">
          Learn / Math for AI
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
          Math for AI
        </h1>
        <p className="max-w-2xl text-sm text-slate-300">
          The foundations that keep showing up everywhere: vectors, dot
          product, gradients, and the geometry of matrices.
        </p>
      </header>

      <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-800" />}>
        <MathForAiContent topics={topics} showMatrixDemo={showMatrixDemo} />
      </Suspense>
    </section>
  );
}
