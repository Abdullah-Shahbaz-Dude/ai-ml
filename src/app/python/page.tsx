import { Suspense } from "react";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { academyPythonTopics } from "@/lib/content/learnPython";
import { getPythonLearnTopics } from "@/lib/content/learnPythonContent";
import { getLearnVideos } from "@/lib/content/learnVideos";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import TrackPageSkeleton from "../ai-ml/components/TrackPageSkeleton";
import PythonClient from "./PythonClient";

type Props = {
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function PythonPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const learnTopics = getPythonLearnTopics();
  const academyTopics = academyPythonTopics(
    getAcademySubjectTopics("11th", "computer"),
  );
  const videos = view === "lectures" ? getLearnVideos("python") : null;
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("python", view)
    : null;

  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <PythonClient
        view={view}
        learnTopics={learnTopics}
        academyTopics={academyTopics}
        videos={videos}
        extras={extras}
      />
    </Suspense>
  );
}
