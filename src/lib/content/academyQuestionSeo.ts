import type { Metadata } from "next";
import { isPublishedAcademySource, readAcademyQuestionSource, readAcademyQuestionManifest, resolveAcademySeoSource, canonicalAcademyPartSlug } from "./academyIndexability";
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

export async function buildAcademyQuestionMetadata({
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
}): Promise<Metadata> {
  if (!qNum || qNum <= 0) {
    return {
      title: "Question Not Found",
      robots: { index: false, follow: true },
    };
  }

  const gradeMeta = getAcademyGradeMeta(grade);
  const subjectTitle = getAcademySubjectMeta(grade, subject).title.replace(/\s*\([^)]*\)$/, "");
  const gradeLabel = gradeMeta ? gradeMeta.shortName : grade.toUpperCase();
  const lessonClean = titleCaseSlug(lesson);
  const moduleClean = titleCaseSlug(module);
  const qSlug = `q${qNum}`;
  const canonicalBase = `/academy/${grade}/${subject}/${module}/${lesson}/${qSlug}`;

  const sourceLocation = await resolveAcademySeoSource(grade, subject, module, lesson);
  const pSlug = partLabel ? canonicalAcademyPartSlug(partLabel.replace(/^p/i,"")) : undefined;
  const raw = await readAcademyQuestionSource(grade, subject, sourceLocation.moduleDir, sourceLocation.lessonSlug, qNum, kind, pSlug);
  const published = isPublishedAcademySource(raw, kind);
  const manifest = await readAcademyQuestionManifest(grade, subject, sourceLocation.moduleDir, sourceLocation.lessonSlug);
  const question = manifest?.questions?.find(item=>item.number===qNum);
  let title = `Question ${qNum} Solution – ${lessonClean} | ${gradeLabel} ${subjectTitle}`;
  let description = `Step-by-step worked solution for Question ${qNum} of ${lessonClean} (${moduleClean}) in ${gradeLabel} ${subjectTitle}.`;
  let canonicalPath = canonicalBase;

  if (kind === "theory") {
    title = `Question ${qNum} Theory & Concept – ${lessonClean} | ${gradeLabel} ${subjectTitle}`;
    description = `First-principles theory and formula derivations for Question ${qNum} of ${lessonClean} (${moduleClean}) in ${gradeLabel} ${subjectTitle}.`;
    canonicalPath = `${canonicalBase}/theory`;
  } else if (kind === "part" && partLabel) {
    const displayPart = partLabel.replace(/^p/i, "");
    title = `Question ${qNum} Part (${displayPart}) Solution – ${lessonClean} | ${gradeLabel} ${subjectTitle}`;
    description = `Step-by-step solution for Question ${qNum} Part (${displayPart}) of ${lessonClean} (${moduleClean}) in ${gradeLabel} ${subjectTitle}.`;
    canonicalPath = `${canonicalBase}/${pSlug}`;
  }

  if (!published) { title = `Question ${qNum} – ${lessonClean} | ${gradeLabel} ${subjectTitle}`; description = `Practice question ${qNum} in ${gradeLabel} ${subjectTitle}. Detailed ${kind === "theory" ? "theory" : "solution"} is not yet published.`; }
  else if (question?.statement?.trim()) {
    const part = kind === "part" ? question.parts?.find(p=>p.label && canonicalAcademyPartSlug(p.label)===pSlug) : undefined;
    const text = (part?.text || question.statement).replace(/\s+/g," ").trim();
    description = `${gradeLabel} ${subjectTitle}, ${lessonClean}, Q${qNum}: ${text}`;
  }
  return buildPageMetadata({
    title,
    description,
    path: canonicalPath,
    canonicalPath,
    type: "article",
    noIndex: legacyRoute || !published,
    follow: true,
    keywords: [
      `Question ${qNum}`,
      lessonClean,
      moduleClean,
      subjectTitle,
      gradeLabel,
      published ? "Solved Exercise" : "Practice Question",
    ],
  });
}
