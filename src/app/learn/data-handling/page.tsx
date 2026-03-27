import { Suspense } from "react";
import DataHandlingClient from "./DataHandlingClient";

export default function DataHandlingPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <DataHandlingClient />
    </Suspense>
  );
}
