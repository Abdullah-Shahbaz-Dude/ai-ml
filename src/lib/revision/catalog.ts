import "server-only";

import {
  academyAbs,
  academyExists,
  academyJoin,
  academyReadUtf8Sync,
  academyReaddirSync,
} from "@/lib/content/academyPaths";
import { getAcademyGradeMeta, getAcademySubjectMeta } from "@/lib/content/academyMetadata";
import {
  PREVIEW_CHAPTER,
  REVISION_GRADES,
  isPreviewChapter,
  type RevisionCatalog,
  type RevisionCatalogChapter,
  type RevisionCatalogGrade,
  type RevisionCatalogSubject,
} from "./types";

function parseNumericPrefix(input: string): { num?: number; rest: string } {
  const match = input.match(/^\s*(\d+)\s*[-_.\s]+(.*)$/);
  if (!match) return { rest: input };
  const num = Number(match[1]);
  return { num: Number.isNaN(num) ? undefined : num, rest: match[2] ?? "" };
}

function titleFromSlug(slug: string): string {
  return slug
    .replace(/^\d+[-_.\s]+/, "")
    .split(/[-_]/g)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function readChapterTitle(grade: string, subject: string, dirName: string): string {
  const chapterPath = academyJoin(academyAbs(grade, subject, dirName), "chapter.mdx");
  if (academyExists(chapterPath)) {
    const raw = academyReadUtf8Sync(chapterPath);
    const titleMatch = raw.match(/^title:\s*"([^"]+)"/m) || raw.match(/^title:\s*(.+)$/m);
    if (titleMatch?.[1]) return titleMatch[1].trim();
  }
  const { rest } = parseNumericPrefix(dirName);
  return titleFromSlug(rest || dirName);
}

function listSubjectChapters(grade: string, subject: string): RevisionCatalogChapter[] {
  const baseDir = academyAbs(grade, subject);
  if (!academyExists(baseDir)) return [];

  const entries = academyReaddirSync(baseDir).filter(
    (entry) => entry.isDirectory() && !entry.name.startsWith("."),
  );
  const hasNumberedUnits = entries.some((entry) => parseNumericPrefix(entry.name).num);

  const chapters: RevisionCatalogChapter[] = [];
  for (const entry of entries) {
    const { num, rest } = parseNumericPrefix(entry.name);
    if (hasNumberedUnits && typeof num !== "number") continue;
    chapters.push({
      id: entry.name,
      slug: (rest || entry.name).trim(),
      title: readChapterTitle(grade, subject, entry.name),
      numberLabel: typeof num === "number" ? String(num).padStart(2, "0") : "00",
      preview: isPreviewChapter(grade, subject, entry.name),
    });
  }

  chapters.sort((a, b) => {
    const an = Number(a.numberLabel);
    const bn = Number(b.numberLabel);
    if (!Number.isNaN(an) && !Number.isNaN(bn) && an !== bn) return an - bn;
    return a.title.localeCompare(b.title);
  });
  return chapters;
}

export function getRevisionCatalog(): RevisionCatalog {
  const grades: RevisionCatalogGrade[] = [];

  for (const grade of REVISION_GRADES) {
    const gradeDir = academyAbs(grade);
    if (!academyExists(gradeDir)) continue;
    const meta = getAcademyGradeMeta(grade);
    const subjectDirs = academyReaddirSync(gradeDir).filter(
      (entry) => entry.isDirectory() && !entry.name.startsWith("."),
    );

    const subjects: RevisionCatalogSubject[] = [];
    for (const subjectDir of subjectDirs) {
      const chapters = listSubjectChapters(grade, subjectDir.name);
      if (chapters.length === 0) continue;
      const subjectMeta = getAcademySubjectMeta(grade, subjectDir.name);
      subjects.push({
        slug: subjectDir.name,
        title: subjectMeta.title,
        chapters,
      });
    }

    if (subjects.length === 0) continue;
    grades.push({
      id: grade,
      title: meta?.name ?? grade,
      subjects,
    });
  }

  return {
    grades,
    preview: { ...PREVIEW_CHAPTER },
  };
}

export function findCatalogChapter(
  grade: string,
  subject: string,
  chapterId: string,
): RevisionCatalogChapter | null {
  const catalog = getRevisionCatalog();
  const gradeEntry = catalog.grades.find((item) => item.id === grade);
  const subjectEntry = gradeEntry?.subjects.find((item) => item.slug === subject);
  return (
    subjectEntry?.chapters.find(
      (chapter) => chapter.id === chapterId || chapter.slug === chapterId,
    ) ?? null
  );
}
