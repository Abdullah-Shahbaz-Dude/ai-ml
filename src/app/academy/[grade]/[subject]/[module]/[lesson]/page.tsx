import type { Metadata } from "next";
import { generateAcademyLessonParams } from "@/lib/content/academyRouteIndex";
import AcademyLessonView from "@/app/academy/components/AcademyLessonView";
import { isPublishedAcademyLesson, lessonFrontmatterText, resolveAcademySeoSource } from "@/lib/content/academyIndexability";
import { getAcademyGradeMeta, getAcademySubjectMeta } from "@/lib/content/academyMetadata";
import { buildPageMetadata } from "@/lib/seo";

// Lesson content is generated at build time and served from the static cache.
// The interactive reader hydrates in the browser; no request-time SSR or periodic regeneration.
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = false;

export function generateStaticParams() {
  return generateAcademyLessonParams();
}

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
};

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { grade, subject, module, lesson } = await props.params;
  const gradeLabel = getAcademyGradeMeta(grade)?.shortName ?? grade;
  const subjectFormatted = getAcademySubjectMeta(grade,subject).title.replace(/\s*\([^)]*\)$/, "");
  const source = await resolveAcademySeoSource(grade,subject,module,lesson);
  const published = await isPublishedAcademyLesson(grade,subject,source.moduleDir,source.lessonSlug,source.raw);
  const lessonClean = lessonFrontmatterText(source.raw,"title") || lesson
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const moduleClean = module
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const path = `/academy/${grade}/${subject}/${module}/${lesson}`;

  return buildPageMetadata({
    title: `${lessonClean} – ${gradeLabel} ${subjectFormatted}`,
    description: published ? lessonFrontmatterText(source.raw,"description") || `${gradeLabel} ${subjectFormatted}: ${lessonClean} in ${moduleClean}. Explore the available theory notes and textbook practice material.` : `${gradeLabel} ${subjectFormatted}: ${lessonClean}. This lesson is not yet published.`,
    noIndex: !published,
    path,
    type: "article",
    keywords: [
      lessonClean,
      moduleClean,
      `${gradeLabel} ${subjectFormatted}`,
      `${subjectFormatted} numericals`,
      "FBISE Federal Board",
      "Punjab Textbook Board",
    ],
  });
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson } = await props.params;
  return (
    <AcademyLessonView
      grade={grade}
      subject={subject}
      module={module}
      lesson={lesson}
    />
  );
}
