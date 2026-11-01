import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isComputerExampleLessonSlug,
  isComputerExerciseLessonSlug,
  resolveAcademyIndexView,
} from "@/lib/content/academyExercises";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAcademySubjectMeta } from "@/lib/content/academyMetadata";

type Props = {
  params: Promise<{ grade: string }>;
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function AcademyComputerPage({
  params,
  searchParams,
}: Props) {
  const { grade } = await params;
  const activeView = resolveAcademyIndexView(await searchParams);

  const allModules = getAcademySubjectModules(grade, "computer");
  const modules =
    activeView === "exercise"
      ? filterModulesBySlug(allModules, isComputerExerciseLessonSlug, {
          lessonLabel: "EXERCISE",
          open: false,
        })
      : activeView === "examples"
        ? filterModulesBySlug(allModules, isComputerExampleLessonSlug, {
            lessonLabel: "EXAMPLE",
            open: false,
          })
        : activeView === "theory" ||
            activeView === "lectures" ||
            activeView === "syllabus"
          ? filterModulesBySlug(
              allModules,
              (slug) =>
                !isComputerExerciseLessonSlug(slug) &&
                !isComputerExampleLessonSlug(slug),
            )
          : [];

  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, "computer", activeView)
    : null;

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "computer");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="computer"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      modules={modules}
      activeView={activeView}
      videos={getAcademyVideos(grade, "computer")}
      extras={extras}
    />
  );
}
