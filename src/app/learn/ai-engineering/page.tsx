import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import AiEngineeringClient from "./AiEngineeringClient";

export default function AiEngineeringPage() {
  const topics = getLearnSectionTopics("ai-engineering");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <AiEngineeringClient topics={topics} />
    </Suspense>
  );
}
