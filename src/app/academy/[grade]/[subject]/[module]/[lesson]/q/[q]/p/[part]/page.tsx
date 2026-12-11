import { notFound } from "next/navigation";
import fs from "node:fs/promises";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import {
  academyAbs,
  academyJoin,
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
  q: string;
  part: string;
};


export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson, q, part } = await props.params;

  const qNum = Number(q);
  if (!Number.isFinite(qNum) || qNum <= 0) notFound();

  const partLabel = decodeURIComponent(part);
  if (!partLabel) notFound();

  const onDiskModule = await resolveAcademyModuleDir(grade, subject, module);
  const unitDirAbs = academyAbs(grade, subject, onDiskModule);
  const onDiskLesson = await resolveAcademyLessonSlug(unitDirAbs, lesson);

  const topics = getAcademySubjectTopics(grade, subject);
  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
  );

  const safePart = partLabel.replace(/[^a-z0-9_-]/gi, "");
  if (!safePart) notFound();

  const mdxPathPrimary = academyJoin(unitDirAbs, onDiskLesson, `q${qNum}`, `p-${safePart}.mdx`);
  const mdxPathFallback = academyJoin(unitDirAbs, onDiskLesson, `q${qNum}`, `${safePart}.mdx`);

  let raw = "";
  try {
    raw = await fs.readFile(mdxPathPrimary, "utf8");
  } catch {
    try {
      raw = await fs.readFile(mdxPathFallback, "utf8");
    } catch {
      const missingMarkdown = `## Part solution coming soon\n\nCreate this file:\n\n\`\`\`\n${mdxPathPrimary}\n\`\`\``;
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
