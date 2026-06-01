import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import MachineLearningClient from "./MachineLearningClient";

export default function MachineLearningPage() {
  const topics = getLearnSectionTopics("machine-learning");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <MachineLearningClient topics={topics} />
    </Suspense>
  );
}
