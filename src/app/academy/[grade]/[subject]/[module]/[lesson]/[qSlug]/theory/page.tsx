import { getAcademyChapterNavigation } from "@/lib/content/academyChapterNavigation";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateAcademyQuestionSlugTheoryParams } from "@/lib/content/academyRouteIndex";
import { buildAcademyQuestionMetadata } from "@/lib/content/academyQuestionSeo";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import {
  academyAbs,
  academyTryReadUtf8,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateAcademyQuestionSlugTheoryParams();
}

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  qSlug: string;
};


function parseQuestionNumber(qSlug: string): number | null {
  const s = String(qSlug ?? "").trim();
  const m = s.match(/^q(\d+)$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { grade, subject, module, lesson, qSlug } = await props.params;
  return buildAcademyQuestionMetadata({
    grade,
    subject,
    module,
    lesson,
    qNum: parseQuestionNumber(qSlug),
    kind: "theory",
  });
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson, qSlug } = await props.params;

  const onDiskModule = await resolveAcademyModuleDir(grade, subject, module);
  const onDiskLesson = await resolveAcademyLessonSlug(
    grade,
    subject,
    onDiskModule,
    lesson,
  );

  const topics = getAcademySubjectTopics(grade, subject);
  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
  );

  const qNum = parseQuestionNumber(qSlug);
  if (!qNum) notFound();

  const mdxPath = academyAbs(
    grade,
    subject,
    onDiskModule,
    onDiskLesson,
    `q${qNum}`,
    "theory.mdx",
  );

  const raw = await academyTryReadUtf8(
    grade,
    subject,
    onDiskModule,
    onDiskLesson,
    `q${qNum}`,
    "theory.mdx",
  );
  if (raw === null) {
    const missingMarkdown = `## Theory coming soon\n\nThis material has not been published yet. You can return to the exercise to continue practising.`;
    return (
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics)}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        markdown={missingMarkdown}
      />
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <AcademyLessonPageLayout
      grade={grade}
      subject={subject}
      categorySlug={module}
      chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics)}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={onDiskLesson}
      markdown={content}
    />
  );
}
