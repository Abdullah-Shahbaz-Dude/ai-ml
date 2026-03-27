import { Suspense } from "react";
import MathForAiClient from "./MathForAiClient";

export default function MathForAiPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <MathForAiClient />
    </Suspense>
  );
}
