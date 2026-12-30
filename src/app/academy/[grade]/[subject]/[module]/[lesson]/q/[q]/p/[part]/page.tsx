import { getAcademyChapterNavigation } from "@/lib/content/academyChapterNavigation";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  // Legacy URL is redirected by next.config.ts before entering this route.
  return [];
}

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  q: string;
  part: string;
};

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { grade, subject, module, lesson, q, part } = await props.params;
  const qNum = Number(q);
  return buildAcademyQuestionMetadata({
    grade,
    subject,
    module,
    lesson,
    qNum: Number.isFinite(qNum) ? qNum : null,
    kind: "part",
    partLabel: decodeURIComponent(part),
    legacyRoute: true,
  });
}


export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson, q, part } = await props.params;

  const qNum = Number(q);
  if (!Number.isFinite(qNum) || qNum <= 0) notFound();

  const partLabel = decodeURIComponent(part);
  if (!partLabel) notFound();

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

  const safePart = partLabel.replace(/[^a-z0-9_-]/gi, "");
  if (!safePart) notFound();

  const mdxPathPrimary = academyAbs(
    grade,
    subject,
    onDiskModule,
    onDiskLesson,
    `q${qNum}`,
    `p-${safePart}.mdx`,
  );

  const raw =
    (await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      onDiskLesson,
      `q${qNum}`,
      `p-${safePart}.mdx`,
    )) ??
    (await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      onDiskLesson,
      `q${qNum}`,
      `${safePart}.mdx`,
    ));
  if (raw === null) {
    const missingMarkdown = `## Part solution coming soon\n\nCreate this file:\n\n\`\`\`\n${mdxPathPrimary}\n\`\`\``;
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
