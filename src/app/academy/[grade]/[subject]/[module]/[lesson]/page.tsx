import type { Metadata } from "next";
import { generateAcademyLessonParams } from "@/lib/content/academyRouteIndex";
import AcademyLessonView from "@/app/academy/components/AcademyLessonView";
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
  const gradeFormatted = grade.toUpperCase();
  const subjectFormatted = subject.charAt(0).toUpperCase() + subject.slice(1);
  const lessonClean = lesson
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const moduleClean = module
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const path = `/academy/${grade}/${subject}/${module}/${lesson}`;

  return buildPageMetadata({
    title: `${lessonClean} – Class ${gradeFormatted} ${subjectFormatted}`,
    description: `Complete textbook theory, derived formulas, solved examples, and numerical exercises for ${lessonClean} (${moduleClean}) in Class ${gradeFormatted} ${subjectFormatted}. FBISE & Punjab Board curriculum.`,
    path,
    type: "article",
    keywords: [
      lessonClean,
      moduleClean,
      `Class ${gradeFormatted} ${subjectFormatted}`,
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
