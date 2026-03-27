import { Suspense } from "react";
import DSAClient from "./DSAClient";

export default function DSAPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <DSAClient />
    </Suspense>
  );
}
