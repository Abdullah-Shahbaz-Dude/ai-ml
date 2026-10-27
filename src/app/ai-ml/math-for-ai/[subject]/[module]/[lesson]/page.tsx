import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AcademyLessonView from "@/app/academy/components/AcademyLessonView";
import {
  MATH_FOR_AI_BASE,
  MATH_FOR_AI_GRADE,
  getMathForAiSubject,
  mathForAiSubjectHref,
} from "@/lib/content/mathForAi";
import { buildPageMetadata } from "@/lib/seo";

type Params = {
  subject: string;
  module: string;
  lesson: string;
};

function titleCase(slug: string) {
  return slug.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { subject, module, lesson } = await props.params;
  const subjectLabel = getMathForAiSubject(subject)?.label ?? titleCase(subject);
  const lessonClean = titleCase(lesson);
  return buildPageMetadata({
    title: `${lessonClean} – ${subjectLabel} | Math for AI`,
    description: `Intuition, worked examples, and NumPy code for ${lessonClean} (${titleCase(module)}) in ${subjectLabel} for machine learning.`,
    path: `${mathForAiSubjectHref(subject)}/${module}/${lesson}`,
    type: "article",
    keywords: [lessonClean, subjectLabel, "math for machine learning", "math for AI"],
  });
}

export default async function Page(props: { params: Promise<Params> }) {
  const { subject, module, lesson } = await props.params;
  if (!getMathForAiSubject(subject)) notFound();
  return (
    <AcademyLessonView
      grade={MATH_FOR_AI_GRADE}
      subject={subject}
      module={module}
      lesson={lesson}
      baseHref={mathForAiSubjectHref(subject)}
      gradeLabel="Math for AI"
      parentCrumbs={[
        { name: "Home", path: "/" },
        { name: "AI & ML", path: "/ai-ml" },
        { name: "Math for AI", path: MATH_FOR_AI_BASE },
      ]}
      educationalLevel="Math for AI"
    />
  );
}
