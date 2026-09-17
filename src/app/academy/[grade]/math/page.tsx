import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import {
  filterModulesBySlug,
  isMathExampleLessonSlug,
  isMathExerciseLessonSlug,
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
  return filterModulesBySlug(
    allModules,
    (slug) =>
      !isMathExerciseLessonSlug(slug) && !isMathExampleLessonSlug(slug),
  );
}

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
        : activeView === "theory" ||
            activeView === "lectures" ||
            activeView === "syllabus"
          ? theoryModules(allModules)
          : [];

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
