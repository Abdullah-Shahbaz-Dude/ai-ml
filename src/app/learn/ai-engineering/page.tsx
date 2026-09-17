import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnSectionTopics } from "@/lib/content/learn";
import { getLearnVideos } from "@/lib/content/learnVideos";
import AiEngineeringClient from "./AiEngineeringClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getLearnSectionTopics("ai-engineering");
  const videos = view === "lectures" ? getLearnVideos("ai-engineering") : null;
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <AiEngineeringClient topics={topics} view={view} videos={videos} />
    </Suspense>
  );
}
