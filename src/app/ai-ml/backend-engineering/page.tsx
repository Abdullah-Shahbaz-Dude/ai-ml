import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getBackendLearnTopics } from "@/lib/content/learnBackendContent";
import { getLearnVideos } from "@/lib/content/learnVideos";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import BackendClient from "./BackendClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function BackendEngineeringPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const learnTopics = getBackendLearnTopics();
  const videos =
    view === "lectures" ? getLearnVideos("backend-engineering") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("backend-engineering", view)
    : null;

  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <BackendClient
        view={view}
        learnTopics={learnTopics}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
