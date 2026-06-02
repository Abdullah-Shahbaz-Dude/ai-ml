import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import DeepLearningClient from "./DeepLearningClient";

export default function DeepLearningPage() {
  const topics = getLearnSectionTopics("deep-learning");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <DeepLearningClient topics={topics} />
    </Suspense>
  );
}
