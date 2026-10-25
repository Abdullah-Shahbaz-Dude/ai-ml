import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import TrackPageSkeleton from "../components/TrackPageSkeleton";
import GenerativeAILLMsClient from "./GenerativeAILLMsClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function GenerativeAILLMsPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getAiMlSectionTopics("generative-ai-llms");
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("generative-ai-llms", view)
    : null;
  return (
    <Suspense fallback={<TrackPageSkeleton />}>
      <GenerativeAILLMsClient topics={topics} view={view} extras={extras} />
    </Suspense>
  );
}
