import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import GenerativeAILLMsClient from "./GenerativeAILLMsClient";

export default function GenerativeAILLMsPage() {
  const topics = getLearnSectionTopics("generative-ai-llms");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <GenerativeAILLMsClient topics={topics} />
    </Suspense>
  );
}
