import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getLearnSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import MachineLearningClient from "./MachineLearningClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getLearnSectionTopics("machine-learning");
  const videos =
    view === "lectures" ? getLearnVideos("machine-learning") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("machine-learning", view)
    : null;
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <MachineLearningClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
