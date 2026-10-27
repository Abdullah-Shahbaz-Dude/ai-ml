import { notFound } from "next/navigation";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import {
  MATH_FOR_AI_SUBJECTS,
  getMathForAiSubject,
} from "@/lib/content/mathForAi";
import MathForAiSubjectIndex from "../MathForAiSubjectIndex";

type Props = {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ view?: string }>;
};

export function generateStaticParams() {
  return MATH_FOR_AI_SUBJECTS.map((s) => ({ subject: s.slug }));
}

export default async function MathForAiSubjectPage({ params, searchParams }: Props) {
  const subject = getMathForAiSubject((await params).subject);
  if (!subject) notFound();
  const view = resolveAcademyIndexView(await searchParams);
  return <MathForAiSubjectIndex subject={subject} view={view} />;
}
