/** Only defer solution markup when the exact authored solution remains in
 * a published, statically generated canonical question or part page. */
import type { ExerciseQuestion } from "@/app/academy/components/exerciseQuestions";
import { getAcademyRouteCatalog } from "./academyRouteIndex";
import { academyModuleUrlSlug } from "./academyVideos";
import { canonicalAcademyPartSlug, isPublishedAcademySource, readAcademyQuestionSource, sourceBody } from "./academyIndexability";

let publishedRouteCandidates: Set<string> | undefined;
const sources = new Map<string, Promise<string | null>>();

function routeCandidates() {
  if (!publishedRouteCandidates) {
    const catalog = getAcademyRouteCatalog();
    publishedRouteCandidates = new Set([
      ...catalog.questionsSlug.map(q => `${q.grade}/${q.subject}/${q.module}/${q.lesson}/${q.qSlug}`),
      ...catalog.questionsSlugParts.map(q => `${q.grade}/${q.subject}/${q.module}/${q.lesson}/${q.qSlug}/${q.pSlug}`),
    ]);
  }
  return publishedRouteCandidates;
}

async function canonicalBody(
  grade: string, subject: string, folder: string, group: string, number: number, partSlug?: string,
): Promise<string | null> {
  const module = academyModuleUrlSlug(folder);
  const key = `${grade}/${subject}/${module}/${group}/q${number}${partSlug ? "/" + partSlug : ""}`;
  if (!routeCandidates().has(key)) return null;
  // These historical URLs intentionally redirect to a different corrected
  // textbook question, so they cannot prove their own part source is served.
  if (grade === "12th" && subject === "math" && module === "graphical-representation-of-functions" &&
      group === "exercise-1-2" && number === 6 && partSlug && /^p[1-4]$/.test(partSlug)) return null;
  let pending = sources.get(key);
  if (!pending) {
    pending = (async () => {
      const kind = partSlug ? "part" : "solution";
      const source = await readAcademyQuestionSource(grade, subject, folder, group, number, kind, partSlug);
      return isPublishedAcademySource(source, kind) ? sourceBody(source) : null;
    })();
    sources.set(key, pending);
  }
  return pending;
}

export async function markCanonicalSolutions(
  grade: string, subject: string, folder: string, group: string,
  questions: ExerciseQuestion[] | null | undefined,
): Promise<ExerciseQuestion[] | null | undefined> {
  if (!questions) return questions;
  return Promise.all(questions.map(async question => {
    const root = question.solutionMarkdown
      ? await canonicalBody(grade, subject, folder, group, question.number)
      : null;
    const canonicalSolutionSsr = !!root && root === question.solutionMarkdown?.trim();
    const parts = question.parts ? await Promise.all(question.parts.map(async part => {
      const solution = part.solutionMarkdown?.trim();
      const source = solution && (!canonicalSolutionSsr || solution !== root)
        ? await canonicalBody(grade, subject, folder, group, question.number, canonicalAcademyPartSlug(part.label))
        : null;
      // A part can fall back to its question's full solution. In that case
      // the canonical question itself contains the exact same text.
      const canDefer = !!solution && ((canonicalSolutionSsr && solution === root) || solution === source);
      return canDefer ? { ...part, canonicalSolutionSsr: true } : part;
    })) : undefined;
    return {
      ...question,
      ...(canonicalSolutionSsr ? { canonicalSolutionSsr: true } : {}),
      ...(parts ? { parts } : {}),
    };
  }));
}
