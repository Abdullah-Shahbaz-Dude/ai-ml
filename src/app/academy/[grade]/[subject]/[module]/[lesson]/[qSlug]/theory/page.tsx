import { notFound } from "next/navigation";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import {
  academyAbs,
  academyReadUtf8,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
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

  let raw = "";
  try {
    raw = await academyReadUtf8(
      grade,
      subject,
      onDiskModule,
      onDiskLesson,
      `q${qNum}`,
      "theory.mdx",
    );
  } catch {
    const missingMarkdown = `## Theory coming soon\n\nCreate this file:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
    return (
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        markdown={missingMarkdown}
      >
        <AcademyLessonMarkdownClient markdown={missingMarkdown} />
      </AcademyLessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <AcademyLessonPageLayout
      grade={grade}
      subject={subject}
      categorySlug={module}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={onDiskLesson}
      markdown={content}
    >
      <AcademyLessonMarkdownClient markdown={content} />
    </AcademyLessonPageLayout>
  );
}
