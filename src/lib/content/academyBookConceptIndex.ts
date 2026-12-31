import type { AcademyCourseIndexModule } from "./academy";
import type { SubjectConcept } from "./concepts";
export type BookConceptReference = { href: string; lesson: string; chapter: string };
export type BookConceptEntry = { title: string; letter: string; domains: string[]; references: BookConceptReference[] };
export type BookConceptIndex = { publishedHrefs: string[]; articles: SubjectConcept[]; lessonCount: number };

function cleanConceptTitle(value: string): string {
  return value.trim().replace(/^#{1,6}\s*/, "").replace(/^\d+(?:\.\d+)*[.):]?\s+/, "").replace(/\*\*/g, "").trim();
}
function usableTitle(title: string): boolean {
  return title.length > 2 && title.length <= 150 && !/^(?:chapter\s+\d+|unit\s+\d+|exercise\b|worked examples?\b|examples?\s*\d|practice\b|quiz\b|questions?\b|summary\b|key takeaways\b|review\b|quick revision\b|learning objectives?\b|introduction$|conclusion$|why\??$|what\??$|solution\b|check your understanding\b|think about\b|answers?\b|activity\b)/i.test(title);
}
export function deriveBookConceptEntries(modules: AcademyCourseIndexModule[], publishedHrefs: string[]): BookConceptEntry[] {
 const publishedSet=new Set(publishedHrefs);
  const map = new Map<string, BookConceptEntry>();
  for (const {module,lesson} of modules.flatMap(module=>module.lessons.map(lesson=>({module,lesson}))).filter(item=>publishedSet.has(item.lesson.href))) {
    const ref = { href: lesson.href, lesson: lesson.title, chapter: module.title };
    for(const title of [lesson.title,...(lesson.subtopics ?? [])].map(cleanConceptTitle).filter(usableTitle)) {
      const key = title.toLowerCase().replace(/\s+/g," ");
      let entry = map.get(key);
      if(!entry) { entry={title,letter:title.match(/[a-z]/i)?.[0].toUpperCase() ?? "#",domains:[],references:[]};map.set(key,entry); }
      if(!entry.domains.includes(module.title)) entry.domains.push(module.title);
      if(!entry.references.some(r=>r.href===ref.href)) entry.references.push(ref);
    }
  }
 return [...map.values()].sort((a,b)=>a.title.localeCompare(b.title));
}
