import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getBackendLearnTopics } from "@/lib/content/learnBackendContent";
import BackendClient from "./BackendClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function BackendEngineeringPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const learnTopics = getBackendLearnTopics();

  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <BackendClient view={view} learnTopics={learnTopics} />
    </Suspense>
  );
}
