import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import AiSpecializationsClient from "./AiSpecializationsClient";

export default function AiSpecializationsPage() {
  const topics = getLearnSectionTopics("ai-specializations");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <AiSpecializationsClient topics={topics} />
    </Suspense>
  );
}
