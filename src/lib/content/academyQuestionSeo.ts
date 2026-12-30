import type { Metadata } from "next";
import { isPublishedAcademySource, readAcademyQuestionSource, readAcademyQuestionManifest, resolveAcademySeoSource, canonicalAcademyPartSlug, lessonFrontmatterText } from "./academyIndexability";
import { academyTryReadUtf8 } from "./academyPaths";
import { buildPageMetadata } from "@/lib/seo";
import { getAcademyGradeMeta, getAcademySubjectMeta } from "./academyMetadata";

const QUESTION_GROUPS: Record<string, string> = {
  "questions-multiple-choice": "MCQ",
  "questions-short-answer": "Short Answer",
  "questions-constructed-response": "Constructed Response",
  "questions-comprehensive": "Comprehensive Question",
  "questions-long": "Long Question",
  "questions-long-answer": "Long Question",
  "questions-numerical-problems": "Numerical Problem",
};

function titleCaseSlug(input: string): string {
  return input.replaceAll("-", " ").replace(/\b\w/g, c => c.toUpperCase());
}

/** Use actual textbook labels when present; never infer a printed decimal question number. */
export function academyQuestionGroupLabel(lesson: string, sourceTitle?: string): string {
  if (QUESTION_GROUPS[lesson]) return QUESTION_GROUPS[lesson];
  const exercise = lesson.match(/^(review-exercise|exercise)-(\d+)(?:-(\d+))?$/i);
  if (exercise) {
    const prefix = exercise[1] === "review-exercise" ? "Review Exercise" : "Exercise";
    const fallback = prefix + " " + exercise[2] + (exercise[3] ? "." + exercise[3] : "");
    // A printed title is authoritative; repair only an unpunctuated numeric slug-derived label.
    return sourceTitle?.trim() && !/^((Review )?Exercise) \d+ \d+$/i.test(sourceTitle.trim()) ? sourceTitle.trim() : fallback;
  }
  return sourceTitle?.trim() || titleCaseSlug(lesson);
}

function chapterNumberFromSource(moduleDir: string, sourceTitle: string): number | null {
  const prefix = moduleDir.match(/^(\d+)-/);
  const titled = sourceTitle.match(/^(?:Chapter|Unit)\s+(\d+)\b/i);
  const number = Number(titled?.[1] ?? prefix?.[1]);
  return Number.isInteger(number) && number > 0 ? number : null;
}

type ChapterContext = { title: string; number: number | null };
const chapterCache = new Map<string, Promise<ChapterContext>>();
async function readChapterContext(grade: string, subject: string, moduleDir: string): Promise<ChapterContext> {
  const key = grade + "/" + subject + "/" + moduleDir;
  const read = async () => {
    const raw = await academyTryReadUtf8(grade, subject, moduleDir, "chapter.mdx");
    const title = lessonFrontmatterText(raw, "title");
    return {
      title: title.replace(/^(?:Chapter|Unit)\s+\d+\s*[:.–-]?\s*/i, "").trim()
        || titleCaseSlug(moduleDir.replace(/^\d+-/, "")),
      number: chapterNumberFromSource(moduleDir, title),
    };
  };
  if (process.env.NODE_ENV !== "production") return read();
  let cached = chapterCache.get(key);
  if (!cached) { cached = read(); chapterCache.set(key, cached); }
  return cached;
}

/** Compact, visible label. Chapter and question numbers describe the source's grouping, not an invented printed number. */
export function academyQuestionHeading(moduleDir: string, lesson: string, qNum: number, sourceTitle?: string): string {
  const group = academyQuestionGroupLabel(lesson, sourceTitle);
  const number = chapterNumberFromSource(moduleDir, "");
  if (lesson.startsWith("questions-")) {
    const prefix = number ? `Ch. ${number} · ` : "";
    return prefix + group + " " + qNum;
  }
  return group + " · Question " + qNum;
}

function plainQuestionText(value: string): string {
  return value
    .replace(/\\\(/g, "").replace(/\\\)/g, "")
    .replace(/\$+/g, "")
    .replace(/\s+/g, " ").trim();
}

export async function buildAcademyQuestionMetadata({
  grade, subject, module, lesson, qNum, kind, partLabel, legacyRoute = false,
}: {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  qNum: number | null;
  kind: "solution" | "theory" | "part";
  partLabel?: string;
  legacyRoute?: boolean;
}): Promise<Metadata> {
  if (!qNum || qNum <= 0) {
    return { title: "Question Not Found", robots: { index: false, follow: true } };
  }

  const gradeMeta = getAcademyGradeMeta(grade);
  const subjectTitle = getAcademySubjectMeta(grade, subject).title.replace(/\s*\(Class \d+\)$/, "");
  const gradeLabel = gradeMeta ? gradeMeta.shortName : grade.toUpperCase();
  const qSlug = `q${qNum}`;
  const canonicalBase = `/academy/${grade}/${subject}/${module}/${lesson}/${qSlug}`;
  const sourceLocation = await resolveAcademySeoSource(grade, subject, module, lesson);
  const chapter = await readChapterContext(grade, subject, sourceLocation.moduleDir);
  const group = academyQuestionGroupLabel(sourceLocation.lessonSlug, lessonFrontmatterText(sourceLocation.raw, "title"));
  const pSlug = partLabel ? canonicalAcademyPartSlug(partLabel.replace(/^p/i, "")) : undefined;
  const raw = await readAcademyQuestionSource(grade, subject, sourceLocation.moduleDir, sourceLocation.lessonSlug, qNum, kind, pSlug);
  const published = isPublishedAcademySource(raw, kind);
  const manifest = await readAcademyQuestionManifest(grade, subject, sourceLocation.moduleDir, sourceLocation.lessonSlug);
  const question = manifest?.questions?.find(item => item.number === qNum);
  const part = kind === "part" ? question?.parts?.find(p => p.label && canonicalAcademyPartSlug(p.label) === pSlug) : undefined;
  const partText = kind === "part" && partLabel
    ? ` Part (${part?.label ?? partLabel.replace(/^p/i, "")})`
    : "";
  const chapterPrefix = chapter.number ? `Ch. ${chapter.number} ` : "";
  const groupQuestion = sourceLocation.lessonSlug.startsWith("questions-")
    ? `${group} ${qNum}`
    : `${group} Q${qNum}`;
  const reference = `${chapterPrefix}${groupQuestion}${partText}`;
  const kindLabel = !published ? "Practice" : kind === "theory" ? "Theory" : "Solution";
  const title = `${gradeLabel} ${subjectTitle} · ${reference} ${kindLabel} – ${chapter.title}`;

  // Prefer concise, complete descriptions over chopped boilerplate or arbitrary guessed keyword phrases.
  const shortContext = `${gradeLabel} ${subjectTitle}: ${reference} (${chapter.title}).`;
  const rawStem = part?.text || question?.statement || "";
  const stem = /[$\\]/.test(rawStem) ? "" : plainQuestionText(rawStem);
  const detail = published
    ? (kind === "theory" ? "Read the concepts and derivation." : "View the worked solution.")
    : `Practice prompt; ${kind === "theory" ? "theory" : "solution"} not yet published.`;
  let description = `${shortContext} ${detail}`;
  const stemDescription = `${gradeLabel} ${subjectTitle}, ${reference}: ${stem}${/[.!?:]$/.test(stem) ? "" : "."} ${detail}`;
  if (published && stem && stem.length > 20 && stemDescription.length <= 155) {
    description = stemDescription;
  } else if (description.length > 155) {
    description = `${gradeLabel} ${subjectTitle}: ${reference}. ${detail}`;
  }

  const canonicalPath = kind === "theory" ? `${canonicalBase}/theory`
    : kind === "part" && partLabel ? `${canonicalBase}/${pSlug}`
    : canonicalBase;
  return buildPageMetadata({
    title, description, path: canonicalPath, canonicalPath, type: "article",
    noIndex: legacyRoute || !published, follow: true,
    keywords: [`Question ${qNum}`, group, chapter.title, subjectTitle, gradeLabel, published ? "Solved Exercise" : "Practice Question"],
  });
}
