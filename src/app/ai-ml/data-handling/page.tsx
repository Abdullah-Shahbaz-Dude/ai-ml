import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import { getLearnVideos } from "@/lib/content/learnVideos";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import DataHandlingClient from "./DataHandlingClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function Page({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getAiMlSectionTopics("data-handling");
  const videos = view === "lectures" ? getLearnVideos("data-handling") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("data-handling", view)
    : null;
  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <DataHandlingClient
        topics={topics}
        view={view}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
