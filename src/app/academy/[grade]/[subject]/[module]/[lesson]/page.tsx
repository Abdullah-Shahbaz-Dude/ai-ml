import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";

import { getAcademySubjectTopics } from "@/lib/content/academy";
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

async function resolveModuleDir(
  grade: string,
  subject: string,
  moduleParam: string,
): Promise<string> {
  const baseDir = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
  );
  const direct = path.join(baseDir, moduleParam);
  try {
    const st = await fs.stat(direct);
    if (st.isDirectory()) return moduleParam;
  } catch {
    // ignore
  }

  try {
    const entries = await fs.readdir(baseDir, { withFileTypes: true });
    const match = entries.find(
      (e) =>
        e.isDirectory() &&
        (e.name === moduleParam || e.name.endsWith(`-${moduleParam}`)),
    );
    if (match) return match.name;
  } catch {
    // ignore
  }

  return moduleParam;
}

async function resolveLessonSlugInDir(
  unitDirAbs: string,
  lessonParam: string,
): Promise<string> {
  const direct = path.join(unitDirAbs, `${lessonParam}.mdx`);
  try {
    const st = await fs.stat(direct);
    if (st.isFile()) return lessonParam;
  } catch {
    // ignore
  }

  try {
    const entries = await fs.readdir(unitDirAbs, { withFileTypes: true });
    const match = entries.find(
      (e) =>
        e.isFile() &&
        e.name.endsWith(".mdx") &&
        e.name.replace(/\.mdx?$/, "").endsWith(`-${lessonParam}`),
    );
    if (match) return match.name.replace(/\.mdx?$/, "");
  } catch {
    // ignore
  }

  return lessonParam;
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson } = await props.params;

  const topics = getAcademySubjectTopics(grade, subject);

  const onDiskModule = await resolveModuleDir(grade, subject, module);
  const unitDirAbs = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
    onDiskModule,
  );
  const onDiskLesson = await resolveLessonSlugInDir(unitDirAbs, lesson);

  const meta = topics.find(
    (t) =>
      t.slug === onDiskLesson &&
      (t.frontmatter.category ?? "") === onDiskModule,
  );
  if (!meta) notFound();

  const mdxPath = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
    onDiskModule,
    `${onDiskLesson}.mdx`,
  );

  const questionsPath = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
    onDiskModule,
    `${onDiskLesson}.questions.json`,
  );

  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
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
    >
      <AcademyLessonMarkdownClient markdown={content} />
    </AcademyLessonPageLayout>
  );
}
