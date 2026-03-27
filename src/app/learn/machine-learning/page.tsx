import { Suspense } from "react";
import MachineLearningClient from "./MachineLearningClient";

export default function MachineLearningPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <MachineLearningClient />
    </Suspense>
  );
}

