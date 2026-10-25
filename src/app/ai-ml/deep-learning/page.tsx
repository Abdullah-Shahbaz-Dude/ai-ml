import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import DeepLearningClient from "./DeepLearningClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getAiMlSectionTopics("deep-learning");
  const videos = view === "lectures" ? getLearnVideos("deep-learning") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("deep-learning", view)
    : null;
  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <DeepLearningClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
