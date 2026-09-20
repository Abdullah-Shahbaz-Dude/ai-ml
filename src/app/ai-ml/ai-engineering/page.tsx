import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getLearnSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import AiEngineeringClient from "./AiEngineeringClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getLearnSectionTopics("ai-engineering");
  const videos = view === "lectures" ? getLearnVideos("ai-engineering") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("ai-engineering", view)
    : null;
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <AiEngineeringClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
