import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import DataHandlingClient from "./DataHandlingClient";

export default function DataHandlingPage() {
  const topics = getLearnSectionTopics("data-handling");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <DataHandlingClient topics={topics} />
    </Suspense>
  );
}
