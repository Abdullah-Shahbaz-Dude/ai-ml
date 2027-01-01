import type { ChapterTopicBundle } from "@/app/academy/components/AcademyLessonPageLayout";
import type { AcademyWorkedExample } from "./academyUnitContent";
import type { ExerciseQuestion } from "@/app/academy/components/exerciseQuestions";
import { splitAcademicQuestionMarkers } from "./academicQuestionMarker";

export type AcademicExerciseGroup = { slug: string; label: string; questions: ExerciseQuestion[]; markdown?: string | null; topicSlug?: string };
type AcademicExample = AcademyWorkedExample & { key: string; number: string; topicSlug: string; topicTitle: string };
export type AcademicCatalog = { examples: AcademicExample[]; exercises: AcademicExerciseGroup[]; count: number };

export function academicExerciseLabel(slug: string) {
  if (/^exercise-\d+-\d+$/.test(slug)) return "Exercise " + slug.slice(9).replace(/-/g, ".");
  return slug.replace(/^questions-/, "").split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export function collectAcademicCatalog(topics: ChapterTopicBundle[] = [], extra: AcademicExerciseGroup[] = []): AcademicCatalog {
  const examples: AcademicExample[] = [];
  const groups = new Map<string, AcademicExerciseGroup>();
  const seenExamples = new Set<string>();
  for (const topic of topics) {
    for (const ex of topic.examples) {
      // Standalone examples may be bundled with multiple sections. Deduplicate only identical authored content within this chapter.
      const fingerprint = ex.title + "\n" + ex.fullMarkdown;
      if (seenExamples.has(fingerprint)) continue;
      seenExamples.add(fingerprint);
      examples.push({ ...ex, key: topic.slug + "-" + ex.id, number: ex.title.match(/^Example\s+([\d.]+)/i)?.[1] ?? String(examples.length + 1), topicSlug: topic.slug, topicTitle: topic.title });
    }
    if (topic.exerciseSlug && (topic.exerciseQuestions?.length || topic.exerciseMarkdown) && !groups.has(topic.exerciseSlug)) {
      groups.set(topic.exerciseSlug, { slug: topic.exerciseSlug, label: academicExerciseLabel(topic.exerciseSlug), questions: topic.exerciseQuestions ?? [], markdown: topic.exerciseMarkdown, topicSlug: topic.slug });
    }
  }
  for (const group of extra) if (!groups.has(group.slug)) groups.set(group.slug, group);
  const exercises = [...groups.values()].sort((a,b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }));
  return { examples, exercises, count: examples.length + exercises.reduce((sum, group) => sum + group.questions.length + (!group.questions.length && group.markdown ? 1 : 0), 0) };
}


/** Preserve IDs and exact question data needed for authored inline references in the initial SSR lesson. */
export function getInlineChapterQuestions(markdown: string, catalog: AcademicCatalog): AcademicExerciseGroup[] {
  const refs = new Map<string, Set<number>>();
  for (const block of splitAcademicQuestionMarkers(markdown)) {
    if (block.kind !== "question") continue;
    const numbers = refs.get(block.group) ?? new Set<number>();
    numbers.add(block.number);
    refs.set(block.group, numbers);
  }
  return catalog.exercises.flatMap(group => {
    const numbers = refs.get(group.slug);
    if (!numbers) return [];
    return [{ slug: group.slug, label: group.label, topicSlug: group.topicSlug,
      questions: group.questions.filter(question => numbers.has(question.number)) }];
  });
}

export type PublicReaderChapterData = {
  version: 1;
  topics: ChapterTopicBundle[];
  exercises: AcademicExerciseGroup[];
};
