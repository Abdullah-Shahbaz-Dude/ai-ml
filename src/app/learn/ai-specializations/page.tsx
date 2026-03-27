import { Suspense } from "react";
import AiSpecializationsClient from "./AiSpecializationsClient";

export default function AiSpecializationsPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <AiSpecializationsClient />
    </Suspense>
  );
}
