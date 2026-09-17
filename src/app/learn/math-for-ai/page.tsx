import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnSectionTopics } from "@/lib/content/learn";
import { getLearnVideos } from "@/lib/content/learnVideos";
import MathForAiClient from "./MathForAiClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function MathForAiPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getLearnSectionTopics("math-for-ai");
  const videos = view === "lectures" ? getLearnVideos("math-for-ai") : null;
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <MathForAiClient topics={topics} view={view} videos={videos} />
    </Suspense>
  );
}
