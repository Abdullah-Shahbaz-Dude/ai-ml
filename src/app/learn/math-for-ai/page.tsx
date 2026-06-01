import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import MathForAiClient from "./MathForAiClient";

export default function MathForAiPage() {
  const topics = getLearnSectionTopics("math-for-ai");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <MathForAiClient topics={topics} />
    </Suspense>
  );
}
