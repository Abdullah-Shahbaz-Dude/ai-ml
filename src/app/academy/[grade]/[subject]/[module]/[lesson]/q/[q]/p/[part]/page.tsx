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
  q: string;
  part: string;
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
  const { grade, subject, module, lesson, q, part } = await props.params;

  const qNum = Number(q);
  if (!Number.isFinite(qNum) || qNum <= 0) notFound();

  const partLabel = decodeURIComponent(part);
  if (!partLabel) notFound();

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

  const safePart = partLabel.replace(/[^a-z0-9_-]/gi, "");
  if (!safePart) notFound();

  const mdxPathPrimary = path.join(
    unitDirAbs,
    onDiskLesson,
    `q${qNum}`,
    `p-${safePart}.mdx`,
  );
  const mdxPathFallback = path.join(
    unitDirAbs,
    onDiskLesson,
    `q${qNum}`,
    `${safePart}.mdx`,
  );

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
