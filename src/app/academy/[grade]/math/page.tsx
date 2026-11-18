import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isMathTheoryLessonSlug,
  resolveAcademyIndexView,
} from "@/lib/content/academyExercises";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAcademySubjectMeta } from "@/lib/content/academyMetadata";
import { getSubjectConcepts } from "@/lib/content/concepts";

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

  const videos = getAcademyVideos(grade, "math");
  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, "math", activeView)
    : null;
  const concepts = await getSubjectConcepts("math");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "math");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="math"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      modules={modules}
      activeView={activeView}
      videos={videos}
      extras={extras}
      concepts={concepts}
    />
  );
}
