import type { AcademyTopicMeta } from "@/lib/content/academy";
import { isComputerExerciseLessonSlug } from "@/lib/content/academyExercises";
import type { LearnTopicMeta } from "@/lib/content/learn";

export const PYTHON_ACADEMY_GRADE = "11th";
export const PYTHON_ACADEMY_SUBJECT = "computer";
export const PYTHON_ACADEMY_CATEGORY = "02-python-programming";
export const PYTHON_ACADEMY_MODULE = "python-programming";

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

export const ADVANCED_LESSON_ORDER: Array<{ category: string; slug: string }> = [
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

export function isAcademyPythonTheorySlug(slug: string): boolean {
  if (slug === "chapter") return false;
  if (isComputerExerciseLessonSlug(slug)) return false;
  return slug.startsWith("2-");
}

export function academyPythonTopics(topics: AcademyTopicMeta[]): AcademyTopicMeta[] {
  return topics.filter(
    (t) => t.frontmatter.category === PYTHON_ACADEMY_CATEGORY,
  );
}

export function academyPythonTheory(topics: AcademyTopicMeta[]): AcademyTopicMeta[] {
  return academyPythonTopics(topics)
    .filter((t) => isAcademyPythonTheorySlug(t.slug))
    .sort((a, b) => (a.frontmatter.order ?? 1e9) - (b.frontmatter.order ?? 1e9));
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

export function intermediateLearnTopics(
  topics: LearnTopicMeta[],
): LearnTopicMeta[] {
  const out: LearnTopicMeta[] = [];
  for (const cat of INTERMEDIATE_CATEGORIES) {
    const items = topics
      .filter((t) => t.frontmatter.category === cat)
      .sort((a, b) => (a.frontmatter.order ?? 0) - (b.frontmatter.order ?? 0));
    out.push(...items);
  }
  return out;
}

export function advancedLearnTopics(topics: LearnTopicMeta[]): LearnTopicMeta[] {
  const out: LearnTopicMeta[] = [];
  for (const { category, slug } of ADVANCED_LESSON_ORDER) {
    const t = topics.find(
      (x) => x.slug === slug && x.frontmatter.category === category,
    );
    if (t) out.push(t);
  }
  return out;
}

export function pythonLevelForCategory(
  category: string,
): Exclude<PythonLevel, "basic"> | null {
  if ((INTERMEDIATE_CATEGORIES as readonly string[]).includes(category)) {
    return "intermediate";
  }
  if (ADVANCED_LESSON_ORDER.some((l) => l.category === category)) {
    return "advanced";
  }
  return null;
}

export function basicLessonHref(slug: string): string {
  return `/learn/python/basic/${slug}`;
}

export function learnLessonHref(category: string, slug: string): string {
  return `/learn/python/${category}/${slug}`;
}

export function academyExerciseHref(slug: string): string {
  return `/academy/${PYTHON_ACADEMY_GRADE}/${PYTHON_ACADEMY_SUBJECT}/${PYTHON_ACADEMY_MODULE}/${slug}`;
}

export function pythonLevelLabel(level: PythonLevel): string {
  if (level === "basic") return "Basic Level";
  if (level === "intermediate") return "Intermediate";
  return "Advanced";
}

export function academyTopicToLearnMeta(topic: AcademyTopicMeta): LearnTopicMeta {
  return {
    slug: topic.slug,
    frontmatter: {
      title: topic.frontmatter.title,
      description: topic.frontmatter.description,
      date: topic.frontmatter.date,
      readingTime: topic.frontmatter.readingTime,
      tags: topic.frontmatter.tags,
      category: topic.frontmatter.category,
      order: topic.frontmatter.order,
      categoryOrder: topic.frontmatter.categoryOrder,
    },
  };
}
