import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import AiSpecializationsClient from "./AiSpecializationsClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function AiSpecializationsPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getAiMlSectionTopics("ai-specializations");
  const videos =
    view === "lectures" ? getLearnVideos("ai-specializations") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("ai-specializations", view)
    : null;

  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <AiSpecializationsClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
