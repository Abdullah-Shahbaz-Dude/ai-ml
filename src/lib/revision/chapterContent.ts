import "server-only";

import {
  academyAbs,
  academyExists,
  academyJoin,
  academyReadUtf8Sync,
  academyReaddirSync,
} from "@/lib/content/academyPaths";
import { isAcademyAuxiliaryMdx } from "@/lib/content/academy";

const MAX_CHAPTER_CHARS = 22_000;

function stripFrontmatter(raw: string): string {
  return raw.replace(/^---[\s\S]*?---\s*/m, "").trim();
}

function isLessonMdx(fileName: string): boolean {
  if (!fileName.endsWith(".mdx")) return false;
  if (isAcademyAuxiliaryMdx(fileName)) return false;
  return true;
}

export function loadChapterRevisionSource(
  grade: string,
  subject: string,
  chapterId: string,
): { title: string; markdown: string } | null {
  const unitDir = academyAbs(grade, subject, chapterId);
  if (!academyExists(unitDir)) return null;

  const chunks: string[] = [];
  const chapterPath = academyJoin(unitDir, "chapter.mdx");
  let title = chapterId;

  if (academyExists(chapterPath)) {
    const raw = academyReadUtf8Sync(chapterPath);
    const titleMatch = raw.match(/^title:\s*"([^"]+)"/m) || raw.match(/^title:\s*(.+)$/m);
    if (titleMatch?.[1]) title = titleMatch[1].trim();
    chunks.push(stripFrontmatter(raw));
  }

  const files = academyReaddirSync(unitDir)
    .filter((entry) => entry.isFile() && isLessonMdx(entry.name))
    .map((entry) => entry.name)
    .sort();

  for (const fileName of files) {
    if (fileName === "chapter.mdx") continue;
    const raw = academyReadUtf8Sync(academyJoin(unitDir, fileName));
    const lessonTitle =
      raw.match(/^title:\s*"([^"]+)"/m)?.[1] || fileName.replace(/\.mdx$/, "");
    chunks.push(`## ${lessonTitle}\n${stripFrontmatter(raw)}`);
    if (chunks.join("\n\n").length >= MAX_CHAPTER_CHARS) break;
  }

  const markdown = chunks.join("\n\n").slice(0, MAX_CHAPTER_CHARS).trim();
  if (!markdown) return null;
  return { title, markdown };
}
