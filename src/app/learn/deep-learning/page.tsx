import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnSectionTopics } from "@/lib/content/learn";
import { getLearnVideos } from "@/lib/content/learnVideos";
import DeepLearningClient from "./DeepLearningClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getLearnSectionTopics("deep-learning");
  const videos = view === "lectures" ? getLearnVideos("deep-learning") : null;
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <DeepLearningClient topics={topics} view={view} videos={videos} />
    </Suspense>
  );
}
