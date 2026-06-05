import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import { getAcademySubjectTopics } from "@/lib/content/academy";

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  qSlug: string;
};

async function resolveModuleDir(
  grade: string,
  subject: string,
  moduleParam: string,
): Promise<string> {
  const baseDir = path.join(process.cwd(), "content", "academy", grade, subject);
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

function parseQuestionNumber(qSlug: string): number | null {
  const s = String(qSlug ?? "").trim();
  const m = s.match(/^q(\d+)$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson, qSlug } = await props.params;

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

  const topics = getAcademySubjectTopics(grade, subject);
  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
  );

  const qNum = parseQuestionNumber(qSlug);
  if (!qNum) notFound();

  const mdxPath = path.join(unitDirAbs, onDiskLesson, `q${qNum}`, "solution.mdx");

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    const missingMarkdown = `## Solution coming soon\n\nCreate this file:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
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
