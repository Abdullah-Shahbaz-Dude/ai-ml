import { notFound } from "next/navigation";
import fs from "node:fs/promises";

import {
  getAcademySubjectTopics,
  getModuleTextbookMarkdown,
} from "@/lib/content/academy";
import {
  academyAbs,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";
import {
  academyModuleUrlSlug,
  getAcademyLessonVideo,
} from "@/lib/content/academyVideos";
import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import ExerciseQuestionList from "@/app/academy/components/ExerciseQuestionList";
import {
  questionPartId,
  type ExerciseQuestion,
} from "@/app/academy/components/exerciseQuestions";

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
};

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson } = await props.params;

  const topics = getAcademySubjectTopics(grade, subject);

  const onDiskModule = await resolveAcademyModuleDir(grade, subject, module);
  const unitDirAbs = academyAbs(grade, subject, onDiskModule);
  const onDiskLesson = await resolveAcademyLessonSlug(unitDirAbs, lesson);

  const meta = topics.find(
    (t) =>
      t.slug === onDiskLesson &&
      (t.frontmatter.category ?? "") === onDiskModule,
  );
  if (!meta) notFound();

  const mdxPath = academyAbs(
    grade,
    subject,
    onDiskModule,
    `${onDiskLesson}.mdx`,
  );

  const questionsPath = academyAbs(
    grade,
    subject,
    onDiskModule,
    `${onDiskLesson}.questions.json`,
  );

  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
  );

  const videoModuleSlug = academyModuleUrlSlug(module);
  const lessonTitle =
    String(meta.frontmatter.title ?? "").trim() || onDiskLesson;
  const video = getAcademyLessonVideo(
    grade,
    subject,
    videoModuleSlug,
    onDiskLesson,
    lessonTitle,
  );

  const textbookMarkdown = await getModuleTextbookMarkdown(
    grade,
    subject,
    onDiskModule,
  );

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    const missingMarkdown = `## Content coming soon\n\nCreate this file to publish the lesson:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
    return (
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        meta={meta}
        markdown={missingMarkdown}
        video={video}
        textbookMarkdown={textbookMarkdown}
      >
        <AcademyLessonMarkdownClient markdown={missingMarkdown} />
      </AcademyLessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  let questions: ExerciseQuestion[] | null = null;
  try {
    const questionsRaw = await fs.readFile(questionsPath, "utf8");
    const parsed = JSON.parse(questionsRaw) as {
      questions?: ExerciseQuestion[];
    };
    if (Array.isArray(parsed.questions)) questions = parsed.questions;
  } catch {
    // ignore
  }

  if (questions) {
    const tocMarkdown = "## Questions";
    const tocItems = questions.map((q) => ({
      depth: 2,
      id: `question-${q.number}`,
      text: `Question ${q.number}`,
      children:
        q.parts && q.parts.length > 0
          ? q.parts.map((p) => ({
              depth: 3,
              id: questionPartId(q.number, p.label),
              text: `(${p.label})`,
            }))
          : undefined,
    }));
    return (
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        meta={meta}
        markdown={tocMarkdown}
        tocItems={tocItems}
        video={video}
        textbookMarkdown={textbookMarkdown}
      >
        <ExerciseQuestionList
          grade={grade}
          subject={subject}
          module={module}
          lesson={onDiskLesson}
          questions={questions}
        />
      </AcademyLessonPageLayout>
    );
  }

  return (
    <AcademyLessonPageLayout
      grade={grade}
      subject={subject}
      categorySlug={module}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={onDiskLesson}
      meta={meta}
      markdown={content}
      video={video}
      textbookMarkdown={textbookMarkdown}
    >
      <AcademyLessonMarkdownClient markdown={content} />
    </AcademyLessonPageLayout>
  );
}
