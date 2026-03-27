import { Suspense } from "react";
import AiEngineeringClient from "./AiEngineeringClient";

export default function AiEngineeringPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <AiEngineeringClient />
    </Suspense>
  );
}
