import { Suspense } from "react";
import PythonClient from "./PythonClient";

export default function PythonPage() {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}>
      <PythonClient />
    </Suspense>
  );
}
