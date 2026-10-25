import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import MathForAiClient from "./MathForAiClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function MathForAiPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getAiMlSectionTopics("math-for-ai");
  const videos = view === "lectures" ? getLearnVideos("math-for-ai") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("math-for-ai", view)
    : null;
  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <MathForAiClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
