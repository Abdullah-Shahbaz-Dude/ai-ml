export type AcademyIndexView =
  | "theory"
  | "grid"
  | "exercise"
  | "syllabus"
  | "examples"
  | "lectures"
  | "labs"
  | "quizzes"
  | "resources"
  | "concepts";

const NAMED_VIEWS = new Set<AcademyIndexView>([
  "grid",
  "syllabus",
  "examples",
  "exercise",
  "lectures",
  "labs",
  "quizzes",
  "resources",
  "concepts",
]);

export function isPhysicsExerciseLessonSlug(slug: string): boolean {
  return (
    slug === "questions-multiple-choice" ||
    slug === "questions-short-answer" ||
    slug === "questions-constructed-response" ||
    slug === "questions-comprehensive" ||
    slug === "questions-numerical-problems"
  );
}

export function isPhysicsExampleLessonSlug(slug: string): boolean {
  return slug.startsWith("examples");
}

export function isMathExerciseLessonSlug(slug: string): boolean {
  return slug.startsWith("exercise-");
}

export function isMathReviewExerciseLessonSlug(slug: string): boolean {
  return slug.startsWith("review-exercise");
}

export function isMathExampleLessonSlug(slug: string): boolean {
  return slug.startsWith("example");
}

/** Theory view: section lessons only (exclude exercises, reviews, examples, explanations). */
export function isMathTheoryLessonSlug(slug: string): boolean {
  return (
    !isMathExerciseLessonSlug(slug) &&
    !isMathReviewExerciseLessonSlug(slug) &&
    !isMathExampleLessonSlug(slug) &&
    slug !== "explanation" &&
    !slug.endsWith("-explanation") &&
    !slug.startsWith("explanation-")
  );
}

export function isComputerExerciseLessonSlug(slug: string): boolean {
  return (
    slug === "questions-multiple-choice" ||
    slug === "questions-short-answer" ||
    slug === "questions-long"
  );
}

export function isComputerExampleLessonSlug(slug: string): boolean {
  return slug.startsWith("example");
}

export function resolveAcademyIndexView(search: {
  view?: string;
  exercise?: string;
}): AcademyIndexView {
  const view = search.view?.trim();
  if (view && NAMED_VIEWS.has(view as AcademyIndexView)) {
    return view as AcademyIndexView;
  }
  if (search.exercise !== undefined && search.exercise !== "") return "exercise";
  return "theory";
}

export function lessonSlugFromHref(href: string): string {
  const parts = href.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "";
}

type FilterableModule = {
  lessons: Array<{ href: string; label: string }>;
  open?: boolean;
};

export function filterModulesBySlug<M extends FilterableModule>(
  modules: M[],
  predicate: (slug: string) => boolean,
  options?: { lessonLabel?: string; open?: boolean },
): M[] {
  return modules
    .map((mod) => {
      const lessons = mod.lessons
        .filter((lesson) => predicate(lessonSlugFromHref(lesson.href)))
        .map((lesson) =>
          options?.lessonLabel
            ? { ...lesson, label: options.lessonLabel }
            : lesson,
        );

      if (lessons.length === 0) return null;

      return {
        ...mod,
        lessons,
        ...(options?.open !== undefined ? { open: options.open } : {}),
      };
    })
    .filter((mod): mod is M => mod !== null);
}
