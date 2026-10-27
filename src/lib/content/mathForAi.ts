import { getAcademySubjectModules } from "./academy";
import {
  filterModulesBySlug,
  isMathTheoryLessonSlug,
} from "./academyExercises";

/**
 * Math for AI subjects, in learning order. Each one is an academy-format
 * subject stored at content/academy/<MATH_FOR_AI_GRADE>/<slug>/.
 */
export const MATH_FOR_AI_SUBJECTS = [
  { slug: "linear-algebra", label: "Linear Algebra" },
  { slug: "calculus", label: "Calculus" },
  { slug: "probability", label: "Probability" },
  { slug: "statistics", label: "Statistics" },
  { slug: "optimization", label: "Optimization" },
] as const;

export const MATH_FOR_AI_GRADE = "ai-ml";
export const MATH_FOR_AI_BASE = "/ai-ml/math-for-ai";

export function getMathForAiSubject(slug: string) {
  return MATH_FOR_AI_SUBJECTS.find((s) => s.slug === slug);
}

export function mathForAiSubjectHref(slug: string) {
  return `${MATH_FOR_AI_BASE}/${slug}`;
}

export function getMathForAiModules(slug: string) {
  return filterModulesBySlug(
    getAcademySubjectModules(MATH_FOR_AI_GRADE, slug, mathForAiSubjectHref(slug)),
    isMathTheoryLessonSlug,
  );
}
