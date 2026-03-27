import { Suspense } from "react";
import AiEngineeringProductionClient from "./AiEngineeringProductionClient";

export default function AIEngineeringProductionPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <AiEngineeringProductionClient />
    </Suspense>
  );
}
