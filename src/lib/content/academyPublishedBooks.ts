import { getAcademyRouteCatalog, type AcademyLessonRouteParam } from "./academyRouteIndex";
import { getAcademySubjectMeta, normalizeAcademyGrade, normalizeAcademySubjectSlug } from "./academyMetadata";
import { isPublishedAcademyLesson } from "./academyIndexability";
import { resolveAcademyModuleDir } from "./academyPaths";

export type PublicAcademyBook = { slug: string; label: string; href: string };
type SubjectRoute = { grade: string; subject: string };

/** Use canonical routable subjects and the same publication test as sitemap/SEO.
 * Accept a subject only when at least one real lesson or practice exists. */
export async function selectPublishedAcademyBooks(
  grade: string,
  subjectRoutes: readonly SubjectRoute[],
  lessonRoutes: readonly AcademyLessonRouteParam[],
  isPublished: (lesson: AcademyLessonRouteParam) => Promise<boolean>,
  labelFor: (subject: string) => string,
): Promise<PublicAcademyBook[]> {
  const canonicalGrade = normalizeAcademyGrade(grade);
  const candidates = new Set(subjectRoutes.filter(r => r.grade === canonicalGrade && normalizeAcademySubjectSlug(r.subject) === r.subject).map(r => r.subject));
  const grouped = new Map<string, AcademyLessonRouteParam[]>();
  for (const lesson of lessonRoutes) {
    if (lesson.grade !== canonicalGrade || !candidates.has(lesson.subject)) continue;
    const list = grouped.get(lesson.subject) ?? [];
    list.push(lesson); grouped.set(lesson.subject, list);
  }
  const available = await Promise.all(Array.from(candidates).map(async slug => {
    for (const lesson of grouped.get(slug) ?? []) {
      if (await isPublished(lesson)) return { slug, label: labelFor(slug), href: `/academy/${canonicalGrade}/${slug}#chapters-curriculum` };
    }
    return null;
  }));
  return available.filter((book): book is PublicAcademyBook => book !== null).sort((a,b) => a.label.localeCompare(b.label));
}

const cache = new Map<string, Promise<PublicAcademyBook[]>>();
export function getPublishedAcademyBooks(grade: string): Promise<PublicAcademyBook[]> {
  const canonicalGrade = normalizeAcademyGrade(grade);
  if (!/^(9|10|11|12)th$/.test(canonicalGrade)) return Promise.resolve([]);
  if (process.env.NODE_ENV === "production") {
    const existing = cache.get(canonicalGrade); if (existing) return existing;
  }
  const catalog = getAcademyRouteCatalog();
  const books = selectPublishedAcademyBooks(canonicalGrade, catalog.gradeSubject, catalog.lessons, async lesson => {
    const module = await resolveAcademyModuleDir(lesson.grade, lesson.subject, lesson.module);
    return isPublishedAcademyLesson(lesson.grade, lesson.subject, module, lesson.lesson);
  }, slug => getAcademySubjectMeta(canonicalGrade, slug).title.replace(/\s*\([^)]*\)\s*$/, ""));
  if (process.env.NODE_ENV === "production") cache.set(canonicalGrade, books);
  return books;
}
