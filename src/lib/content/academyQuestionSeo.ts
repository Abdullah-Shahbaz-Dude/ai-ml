import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import {
  getAcademyGradeMeta,
  getAcademySubjectMeta,
} from "./academyMetadata";

function titleCaseSlug(input: string): string {
  return input
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function romanToNumberString(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/^p/i, "");
  const numeric = Number(cleaned);
  if (Number.isFinite(numeric) && numeric > 0) return `p${numeric}`;

  const romanMap: Record<string, number> = {
    i: 1,
    ii: 2,
    iii: 3,
    iv: 4,
    v: 5,
    vi: 6,
    vii: 7,
    viii: 8,
    ix: 9,
    x: 10,
    xi: 11,
    xii: 12,
  };
  const romanNum = romanMap[cleaned];
  if (romanNum) return `p${romanNum}`;
  return `p${cleaned}`;
}

export function buildAcademyQuestionMetadata({
  grade,
  subject,
  module,
  lesson,
  qNum,
  kind,
  partLabel,
  legacyRoute = false,
}: {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  qNum: number | null;
  kind: "solution" | "theory" | "part";
  partLabel?: string;
  legacyRoute?: boolean;
}): Metadata {
  if (!qNum || qNum <= 0) {
    return {
      title: "Question Not Found",
      robots: { index: false, follow: true },
    };
  }

  const gradeMeta = getAcademyGradeMeta(grade);
  const { title: subjectTitle } = getAcademySubjectMeta(grade, subject);
  const gradeLabel = gradeMeta ? gradeMeta.shortName : grade.toUpperCase();
  const lessonClean = titleCaseSlug(lesson);
  const moduleClean = titleCaseSlug(module);
  const qSlug = `q${qNum}`;
  const canonicalBase = `/academy/${grade}/${subject}/${module}/${lesson}/${qSlug}`;

  let title = `Question ${qNum} Solution – ${lessonClean} | ${subjectTitle}`;
  let description = `Step-by-step worked solution for Question ${qNum} of ${lessonClean} (${moduleClean}) in ${gradeLabel} ${subjectTitle}.`;
  let canonicalPath = canonicalBase;

  if (kind === "theory") {
    title = `Question ${qNum} Theory & Concept – ${lessonClean} | ${subjectTitle}`;
    description = `First-principles theory and formula derivations for Question ${qNum} of ${lessonClean} (${moduleClean}) in ${gradeLabel} ${subjectTitle}.`;
    canonicalPath = `${canonicalBase}/theory`;
  } else if (kind === "part" && partLabel) {
    const pSlug = romanToNumberString(partLabel);
    const displayPart = partLabel.replace(/^p/i, "");
    title = `Question ${qNum} Part (${displayPart}) Solution – ${lessonClean} | ${subjectTitle}`;
    description = `Step-by-step solution for Question ${qNum} Part (${displayPart}) of ${lessonClean} (${moduleClean}) in ${gradeLabel} ${subjectTitle}.`;
    canonicalPath = `${canonicalBase}/${pSlug}`;
  }

  return buildPageMetadata({
    title,
    description,
    path: canonicalPath,
    canonicalPath,
    type: "article",
    noIndex: legacyRoute,
    follow: true,
    keywords: [
      `Question ${qNum}`,
      lessonClean,
      moduleClean,
      subjectTitle,
      gradeLabel,
      "Solved Exercise",
    ],
  });
}
