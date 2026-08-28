import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isComputerExampleLessonSlug,
  isComputerExerciseLessonSlug,
  resolveAcademyIndexView,
} from "@/lib/content/academyExercises";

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
        : activeView === "theory"
          ? filterModulesBySlug(
              allModules,
              (slug) =>
                !isComputerExerciseLessonSlug(slug) &&
                !isComputerExampleLessonSlug(slug),
            )
          : [];

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="computer"
      subjectKicker="Computer"
      subjectTitle={`Computer (${grade})`}
      modules={modules}
      activeView={activeView}
    />
  );
}
