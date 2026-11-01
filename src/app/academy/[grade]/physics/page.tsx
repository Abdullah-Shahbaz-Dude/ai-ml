import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isPhysicsExampleLessonSlug,
  isPhysicsExerciseLessonSlug,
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

export default async function AcademyPhysicsPage({
  params,
  searchParams,
}: Props) {
  const { grade } = await params;
  const activeView = resolveAcademyIndexView(await searchParams);

  const allModules = getAcademySubjectModules(grade, "physics");
  const modules =
    activeView === "exercise"
      ? filterModulesBySlug(allModules, isPhysicsExerciseLessonSlug, {
          lessonLabel: "EXERCISE",
          open: false,
        })
      : activeView === "examples"
        ? filterModulesBySlug(allModules, isPhysicsExampleLessonSlug, {
            lessonLabel: "EXAMPLE",
            open: false,
          })
        : activeView === "theory" ||
            activeView === "lectures" ||
            activeView === "syllabus"
          ? filterModulesBySlug(
              allModules,
              (slug) =>
                !isPhysicsExerciseLessonSlug(slug) &&
                !isPhysicsExampleLessonSlug(slug),
            )
          : [];

  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, "physics", activeView)
    : null;

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "physics");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="physics"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      modules={modules}
      activeView={activeView}
      videos={getAcademyVideos(grade, "physics")}
      extras={extras}
    />
  );
}
