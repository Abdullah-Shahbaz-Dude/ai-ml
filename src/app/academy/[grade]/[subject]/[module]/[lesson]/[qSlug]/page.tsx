import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import { getAcademySubjectTopics } from "@/lib/content/academy";

type QuestionsManifest = {
  questions?: Array<{
    number: number;
    statement?: string;
    parts?: Array<{ label: string; text: string }>;
  }>;
};

type SideNavItem = {
  label: string;
  href: string;
  active?: boolean;
  indent?: boolean;
};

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

  const questionsPath = path.join(
    process.cwd(),
    "content",
    "academy",
    grade,
    subject,
    onDiskModule,
    `${onDiskLesson}.questions.json`,
  );

  let manifest: QuestionsManifest | null = null;
  try {
    const rawQuestions = await fs.readFile(questionsPath, "utf8");
    manifest = JSON.parse(rawQuestions) as QuestionsManifest;
  } catch {
    manifest = null;
  }

  const question = (manifest?.questions ?? []).find((x) => x.number === qNum);
  const parts = question?.parts ?? [];

  const headerTitle = `Question ${qNum}`;
  const headerDescription = String(question?.statement ?? "").trim();

  const baseQuestionHref = `/academy/${grade}/${subject}/${module}/${onDiskLesson}/q${qNum}`;

  const romanToInt = (raw: string): number | null => {
    const s = String(raw ?? "")
      .trim()
      .toUpperCase();
    if (!s) return null;
    if (!/^[IVXLCDM]+$/.test(s)) return null;

    const map: Record<string, number> = {
      I: 1,
      V: 5,
      X: 10,
      L: 50,
      C: 100,
      D: 500,
      M: 1000,
    };

    let total = 0;
    for (let i = 0; i < s.length; i += 1) {
      const cur = map[s[i]];
      const next = i + 1 < s.length ? map[s[i + 1]] : 0;
      if (!cur) return null;
      if (next > cur) total -= cur;
      else total += cur;
    }
    return total > 0 ? total : null;
  };

  const makePartHref = (label: string) => {
    const labelRaw = String(label ?? "").trim();
    const roman = romanToInt(labelRaw);
    const numeric = Number(labelRaw);
    const partSeg = Number.isFinite(numeric)
      ? `p${numeric}`
      : typeof roman === "number"
        ? `p${roman}`
        : `p${encodeURIComponent(labelRaw)}`;
    return `${baseQuestionHref}/${partSeg}`;
  };

  const sideNavTitle = `Question ${qNum}`;
  const sideNavItems: SideNavItem[] = [
    {
      label: "Solution",
      href: baseQuestionHref,
      active: true,
    },
    {
      label: "Theory",
      href: `${baseQuestionHref}/theory`,
    },
    ...parts.map((p) => {
      const preview = String(p.text ?? "").trim();
      const short = preview ? preview.replace(/\s+/g, " ") : "";
      return {
        label: short ? `(${p.label}) ${short}` : `(${p.label})`,
        href: makePartHref(p.label),
        indent: true,
      };
    }),
  ];

  const mdxPath = path.join(
    unitDirAbs,
    onDiskLesson,
    `q${qNum}`,
    "solution.mdx",
  );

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
      headerTitle={headerTitle}
      headerDescription={headerDescription}
      sideNavTitle={sideNavTitle}
      sideNavItems={sideNavItems}
    >
      <AcademyLessonMarkdownClient markdown={content} />
    </AcademyLessonPageLayout>
  );
}
