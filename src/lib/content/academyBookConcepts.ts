import type { AcademyCourseIndexModule } from "./academy";
import { getSubjectConcepts } from "./concepts";
import { resolveAcademyModuleDir } from "./academyPaths";
import { isPublishedAcademyLesson } from "./academyIndexability";
import { getAcademyRouteCatalog } from "./academyRouteIndex";

import type { BookConceptIndex } from "./academyBookConceptIndex";
export async function getAcademyBookConceptIndex(grade: string, subject: string, modules: AcademyCourseIndexModule[]): Promise<BookConceptIndex | undefined> {
  if (!/^(9|10|11|12)th$/.test(grade) || !["math","physics","computer"].includes(subject)) return undefined;
  const base = `/academy/${grade}/${subject}`;
  const canonical = new Set(getAcademyRouteCatalog().lessons.filter(r=>r.grade===grade && r.subject===subject).map(r=>`${base}/${r.module}/${r.lesson}`));
  const candidates = modules.flatMap(module => module.lessons.map(lesson => ({module,lesson}))).filter(({lesson})=>canonical.has(lesson.href) && !/^(?:exercise-|review-exercise|questions-|example|answers$)/.test(lesson.href.split("/").at(-1) ?? ""));
  const published = (await Promise.all(candidates.map(async item => {
    const parts = item.lesson.href.split("/");
    const dir = await resolveAcademyModuleDir(grade,subject,parts[4]);
    return await isPublishedAcademyLesson(grade,subject,dir,parts[5]) ? item : null;
  }))).filter((item): item is typeof candidates[number] => item !== null);
  // Keep the authored explanations only where a same-book reference resolves to real content.
  const publishedHref = new Set(published.map(item => item.lesson.href));
  const references = (href: string): string | null => {
    if(href===base) return base;
    if(!href.startsWith(base+"/")) return null;
    const [module,lesson]=href.slice(base.length+1).split("/");
    const normalized = module.replace(/^\d+[-_.]+/,"");
    const target = `${base}/${normalized}${lesson ? "/"+lesson : ""}`;
    if(lesson) return publishedHref.has(target) ? target : null;
    return published.find(item=>item.lesson.href.startsWith(target+"/"))?.lesson.href ?? null;
  };
  const articles = (await getSubjectConcepts(subject)).flatMap(article => {
    const refs=article.textbookReferences.flatMap(ref=>{const href=references(ref.href);return href ? [{...ref,href}] : [];});
    return refs.length ? [{...article,textbookReferences:refs}] : [];
  });
  return { publishedHrefs:[...publishedHref],articles,lessonCount:published.length };
}
