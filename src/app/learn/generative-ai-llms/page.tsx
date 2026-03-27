import { Suspense } from "react";
import GenerativeAILLMsClient from "./GenerativeAILLMsClient";

export default function GenerativeAILLMsPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <GenerativeAILLMsClient />
    </Suspense>
  );
}
