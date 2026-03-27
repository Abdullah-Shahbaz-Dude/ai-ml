import { Suspense } from "react";
import DeepLearningClient from "./DeepLearningClient";

export default function DeepLearningPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <DeepLearningClient />
    </Suspense>
  );
}

