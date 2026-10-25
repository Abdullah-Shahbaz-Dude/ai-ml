import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import MachineLearningClient from "./MachineLearningClient";

type Props = {
  searchParams: Promise<{ view?: string; cat?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const resolved = await searchParams;
  const view = resolveAcademyIndexView(resolved);
  const cat = resolved.cat;
  const topics = getAiMlSectionTopics("machine-learning");
  const videos =
    view === "lectures" ? getLearnVideos("machine-learning") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("machine-learning", view)
    : null;
  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <MachineLearningClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
        defaultCategorySlug={cat}
      />
    </Suspense>
  );
}
