import type { AcademyTopicMeta } from "./academy";
import { isNationalBoardReader } from "./academicReader";
import { academyExists, academyReadUtf8Sync } from "./academyPaths";

export type ChapterDestination = {
  number: number;
  title: string;
  href: string;
};

export type AcademyChapterNavigation = {
  current: ChapterDestination;
  previous: ChapterDestination | null;
  next: ChapterDestination | null;
};

function chapterFolder(category: string) {
  const match = category.match(/^(\d+)[-_.\s]+(.+)$/);
  return match ? { order: Number(match[1]), slug: match[2] } : null;
}

function chapterTitle(slug: string) {
  const smallWords = new Set(["and", "of", "the", "in", "to", "for", "with", "at"]);
  return slug.split(/[-_]/g).filter(Boolean).map((word, i) =>
    i && smallWords.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)
  ).join(" ");
}

// Chapter summaries are not lesson routes, but their explicit display title
// is preferred for hover/accessible labels. Cache only production reads;
// editing a local chapter title remains immediately visible in development.
const chapterTitleCache = new Map<string, string>();
function chapterDisplayTitle(grade: string, subject: string, folder: string, slug: string) {
  const key = `${grade}/${subject}/${folder}`;
  if (process.env.NODE_ENV === "production" && chapterTitleCache.has(key)) return chapterTitleCache.get(key)!;
  let title = "";
  if (academyExists(grade, subject, folder, "chapter.mdx")) {
    try {
      const raw = academyReadUtf8Sync(grade, subject, folder, "chapter.mdx");
      const frontmatter = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/)?.[1];
      title = frontmatter?.match(/^title:\s*(.+?)\s*$/m)?.[1]?.trim() ?? "";
      if ((title.startsWith('"') && title.endsWith('"')) || (title.startsWith("'") && title.endsWith("'"))) title = title.slice(1, -1);
      // Number is already supplied independently from the printed lesson
      // code; remove only an explicit heading prefix, not title words.
      title = title.replace(/^(?:chapter|unit)\s+\d+\s*[:.·–—-]\s*/i, "").trim();
    } catch { /* Slug title is a safe fallback. */ }
  }
  title = title || chapterTitle(slug);
  if (process.env.NODE_ENV === "production") chapterTitleCache.set(key, title);
  return title;
}

/**
 * Use the same visible topic metadata that feeds the reader. Numeric folder
 * order is textbook order; the lesson code supplies the printed chapter number
 * (e.g. Class 12 Physics folder 01 starts at textbook Chapter 13).
 * Exclude auxiliary, exercise/review and hidden records, so each destination
 * is the first actual lesson URL, never a bare module URL.
 */
export function getAcademyChapterNavigation(
  grade: string,
  subject: string,
  module: string,
  topics: readonly AcademyTopicMeta[],
  baseHref = `/academy/${grade}/${subject}`,
): AcademyChapterNavigation | undefined {
  if (!isNationalBoardReader(grade, subject, module)) return undefined;

  const groups = new Map<string, AcademyTopicMeta[]>();
  for (const topic of topics) {
    const category = topic.frontmatter.category ?? "";
    // The approved special Chapter 5 reader remains unchanged but is a real
    // neighboring chapter destination for the newly released Grade 11 book.
    const approvedSpecialChapter = grade === "11th" && subject === "math" && chapterFolder(category)?.slug === "partial-fractions";
    if (!chapterFolder(category) || topic.frontmatter.hidden || (!isNationalBoardReader(grade, subject, category) && !approvedSpecialChapter)) continue;
    if (/^(?:exercise(?:-|$)|review(?:-|$)|questions-|examples-|chapter$|textbook$|explanation(?:-|$))/.test(topic.slug)
      || /-(?:explanation|textbook)$/.test(topic.slug)) continue;
    const list = groups.get(category) ?? [];
    list.push(topic);
    groups.set(category, list);
  }

  const chapters = Array.from(groups.entries()).map(([folder, lessons]) => {
    const chapter = chapterFolder(folder)!;
    const first = [...lessons].sort((a, b) =>
      (a.frontmatter.order ?? Number.MAX_SAFE_INTEGER) - (b.frontmatter.order ?? Number.MAX_SAFE_INTEGER)
      || a.slug.localeCompare(b.slug, undefined, { numeric: true })
    )[0];
    const printedChapter = first.slug.match(/^(\d+)[-_.]\d+(?:[-_.]|$)/);
    return {
      folder,
      order: chapter.order,
      slug: chapter.slug,
      destination: {
        number: printedChapter ? Number(printedChapter[1]) : chapter.order,
        title: chapterDisplayTitle(grade, subject, folder, chapter.slug),
        href: `${baseHref}/${chapter.slug}/${first.slug}`,
      },
    };
  }).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  const at = chapters.findIndex(chapter => chapter.folder === module || chapter.slug === module);
  if (at < 0) return undefined;
  return {
    current: chapters[at].destination,
    previous: chapters[at - 1]?.destination ?? null,
    next: chapters[at + 1]?.destination ?? null,
  };
}
