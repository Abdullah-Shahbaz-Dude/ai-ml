import { Suspense } from "react";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { academyPythonTopics } from "@/lib/content/learnPython";
import { getPythonLearnTopics } from "@/lib/content/learnPythonContent";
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

  return (
    <Suspense
      fallback={<div className="h-12 animate-pulse rounded bg-slate-200" />}
    >
      <PythonClient
        view={view}
        learnTopics={learnTopics}
        academyTopics={academyTopics}
      />
    </Suspense>
  );
}
