import { Suspense } from "react";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getLearnExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getLearnSectionTopics } from "@/lib/content/learn";
import GenerativeAILLMsClient from "./GenerativeAILLMsClient";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function GenerativeAILLMsPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  const topics = getLearnSectionTopics("generative-ai-llms");
  const extras = isCourseExtraKind(view)
    ? getLearnExtras("generative-ai-llms", view)
    : null;
  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <GenerativeAILLMsClient topics={topics} view={view} extras={extras} />
    </Suspense>
  );
}
