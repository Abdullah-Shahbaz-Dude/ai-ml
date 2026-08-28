import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isPhysicsExampleLessonSlug,
  isPhysicsExerciseLessonSlug,
  resolveAcademyIndexView,
} from "@/lib/content/academyExercises";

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
        : activeView === "theory"
          ? filterModulesBySlug(
              allModules,
              (slug) =>
                !isPhysicsExerciseLessonSlug(slug) &&
                !isPhysicsExampleLessonSlug(slug),
            )
          : [];

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="physics"
      subjectKicker="Physics"
      subjectTitle={`Physics (${grade})`}
      modules={modules}
      activeView={activeView}
    />
  );
}
