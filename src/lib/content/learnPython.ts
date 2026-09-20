import type { AcademyTopicMeta } from "@/lib/content/academy";
import { isComputerExerciseLessonSlug } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/ai-ml";

export const PYTHON_ACADEMY_GRADE = "11th";
export const PYTHON_ACADEMY_SUBJECT = "computer";
export const PYTHON_ACADEMY_CATEGORY = "02-python-programming";
export const PYTHON_ACADEMY_MODULE = "python-programming";
export const BASIC_CATEGORY = "basic";

export const INTERMEDIATE_CATEGORIES = [
  "the-sandbox",
  "atoms-of-data",
  "controlling-the-flow",
  "collections-bags-of-data",
  "mapping-reality",
  "functions-reusable-logic",
  "advanced-function-mechanics",
  "error-handling",
  "file-io",
] as const;

export const ADVANCED_LESSON_ORDER: Array<{ category: string; slug: string }> =
  [
    { category: "oop", slug: "overview" },
    { category: "oop", slug: "Inheritance" },
    { category: "oop", slug: "Encapsulation" },
    { category: "oop", slug: "Polymorphism" },
    { category: "oop", slug: "Abstraction" },
    { category: "decorators", slug: "overview" },
    { category: "iterators-generators", slug: "overview" },
    { category: "type-hints", slug: "overview" },
    { category: "async-python", slug: "overview" },
    { category: "capstone-project", slug: "overview" },
  ];

export type PythonLevel = "basic" | "intermediate" | "advanced";

export type PythonLearnTopic = LearnTopicMeta & {
  level: PythonLevel;
  filePath: string;
};

export function isAcademyPythonTheorySlug(slug: string): boolean {
  if (slug === "chapter") return false;
  if (isComputerExerciseLessonSlug(slug)) return false;
  return slug.startsWith("2-");
}

export function isBasicTheorySlug(slug: string): boolean {
  if (slug === "chapter") return false;
  if (isComputerExerciseLessonSlug(slug)) return false;
  return true;
}

export function academyPythonTopics(
  topics: AcademyTopicMeta[],
): AcademyTopicMeta[] {
  return topics.filter(
    (t) => t.frontmatter.category === PYTHON_ACADEMY_CATEGORY,
  );
}

const EXERCISE_SLUGS = [
  "questions-multiple-choice",
  "questions-short-answer",
  "questions-long",
] as const;

export function academyPythonExercises(
  topics: AcademyTopicMeta[],
): AcademyTopicMeta[] {
  const inChapter = academyPythonTopics(topics);
  return EXERCISE_SLUGS.flatMap((slug) => {
    const found = inChapter.find((t) => t.slug === slug);
    return found ? [found] : [];
  });
}

export function basicLearnTopics<T extends LearnTopicMeta>(topics: T[]): T[] {
  return topics
    .filter(
      (t) =>
        t.frontmatter.category === BASIC_CATEGORY && isBasicTheorySlug(t.slug),
    )
    .sort(
      (a, b) => (a.frontmatter.order ?? 1e9) - (b.frontmatter.order ?? 1e9),
    );
}

function categoryRank(category: string, preferred: readonly string[]) {
  const i = preferred.indexOf(category);
  return i === -1 ? preferred.length : i;
}

export function intermediateLearnTopics<T extends LearnTopicMeta>(
  topics: T[],
): T[] {
  const items = topics.filter((t) => pythonTopicLevel(t) === "intermediate");
  return items.sort((a, b) => {
    const rank =
      categoryRank(a.frontmatter.category ?? "", INTERMEDIATE_CATEGORIES) -
      categoryRank(b.frontmatter.category ?? "", INTERMEDIATE_CATEGORIES);
    if (rank !== 0) return rank;
    return (a.frontmatter.order ?? 0) - (b.frontmatter.order ?? 0);
  });
}

export function advancedLearnTopics<T extends LearnTopicMeta>(
  topics: T[],
): T[] {
  const items = topics.filter((t) => pythonTopicLevel(t) === "advanced");
  const preferred = ADVANCED_LESSON_ORDER.map((l) => `${l.category}/${l.slug}`);
  return items.sort((a, b) => {
    const aKey = `${a.frontmatter.category ?? ""}/${a.slug}`;
    const bKey = `${b.frontmatter.category ?? ""}/${b.slug}`;
    const rank = categoryRank(aKey, preferred) - categoryRank(bKey, preferred);
    if (rank !== 0) return rank;
    return (a.frontmatter.order ?? 0) - (b.frontmatter.order ?? 0);
  });
}

export function pythonLevelForCategory(category: string): PythonLevel | null {
  if (category === BASIC_CATEGORY) return "basic";
  if ((INTERMEDIATE_CATEGORIES as readonly string[]).includes(category)) {
    return "intermediate";
  }
  if (ADVANCED_LESSON_ORDER.some((l) => l.category === category)) {
    return "advanced";
  }
  return null;
}

export function pythonTopicLevel(topic: LearnTopicMeta): PythonLevel | null {
  if (
    "level" in topic &&
    typeof (topic as PythonLearnTopic).level === "string"
  ) {
    return (topic as PythonLearnTopic).level;
  }
  return pythonLevelForCategory(topic.frontmatter.category ?? "");
}

export function basicLessonHref(slug: string): string {
  return `/ai-ml/python/basic/${slug}`;
}

export function learnLessonHref(category: string, slug: string): string {
  return `/ai-ml/python/${category}/${slug}`;
}

export function academyExerciseHref(slug: string): string {
  return `/academy/${PYTHON_ACADEMY_GRADE}/${PYTHON_ACADEMY_SUBJECT}/${PYTHON_ACADEMY_MODULE}/${slug}`;
}

export function pythonLevelLabel(level: PythonLevel): string {
  if (level === "basic") return "Basic Level";
  if (level === "intermediate") return "Intermediate";
  return "Advanced";
}
