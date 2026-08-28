import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isMathExampleLessonSlug,
  isMathExerciseLessonSlug,
  resolveAcademyIndexView,
} from "@/lib/content/academyExercises";

type Props = {
  params: Promise<{ grade: string }>;
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function AcademyMathPage({ params, searchParams }: Props) {
  const { grade } = await params;
  const activeView = resolveAcademyIndexView(await searchParams);

  const allModules = getAcademySubjectModules(grade, "math");
  const modules =
    activeView === "exercise"
      ? filterModulesBySlug(allModules, isMathExerciseLessonSlug, {
          lessonLabel: "EXERCISE",
          open: false,
        })
      : activeView === "examples"
        ? filterModulesBySlug(allModules, isMathExampleLessonSlug, {
            lessonLabel: "EXAMPLE",
            open: false,
          })
        : activeView === "theory"
          ? filterModulesBySlug(
              allModules,
              (slug) =>
                !isMathExerciseLessonSlug(slug) && !isMathExampleLessonSlug(slug),
            )
          : [];

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="math"
      subjectKicker="Math"
      subjectTitle={`Mathematics (${grade})`}
      modules={modules}
      activeView={activeView}
    />
  );
}
