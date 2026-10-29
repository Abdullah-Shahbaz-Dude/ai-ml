import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isMathExampleLessonSlug,
  isMathExerciseLessonSlug,
  isMathTheoryLessonSlug,
  resolveAcademyIndexView,
} from "@/lib/content/academyExercises";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";

type Props = {
  params: Promise<{ grade: string }>;
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

function theoryModules(
  allModules: ReturnType<typeof getAcademySubjectModules>,
) {
  const filtered = filterModulesBySlug(allModules, isMathTheoryLessonSlug);
  if (filtered.length > 0) return filtered;
  return allModules;
}

export default async function AcademyMathPage({ params, searchParams }: Props) {
  const { grade } = await params;
  const rawView = resolveAcademyIndexView(await searchParams);
  // In the unified subject experience, legacy "exercise" or "examples" view modes map to canonical chapter directory
  const activeView =
    rawView === "exercise" || rawView === "examples" ? "theory" : rawView;

  const allModules = getAcademySubjectModules(grade, "math");
  const modules = theoryModules(allModules);

  const videos =
    activeView === "lectures" ? getAcademyVideos(grade, "math") : null;
  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, "math", activeView)
    : null;

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="math"
      subjectKicker="Math"
      subjectTitle={`Mathematics (${grade})`}
      modules={modules}
      activeView={activeView}
      videos={videos}
      extras={extras}
    />
  );
}
