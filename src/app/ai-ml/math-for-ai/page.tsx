import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { MATH_FOR_AI_SUBJECTS } from "@/lib/content/mathForAi";
import MathForAiSubjectIndex from "./MathForAiSubjectIndex";

type Props = {
  searchParams: Promise<{ view?: string }>;
};

export default async function MathForAiPage({ searchParams }: Props) {
  const view = resolveAcademyIndexView(await searchParams);
  return <MathForAiSubjectIndex subject={MATH_FOR_AI_SUBJECTS[0]} view={view} />;
}
