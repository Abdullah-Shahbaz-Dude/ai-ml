import { Suspense } from "react";
import { getLearnSectionTopics } from "@/lib/content/learn";
import PythonClient from "./PythonClient";

export default function PythonPage() {
  const topics = getLearnSectionTopics("python");
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <PythonClient topics={topics} />
    </Suspense>
  );
}
