import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import { academyAbs } from "@/lib/content/academyPaths";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/learn/components/LessonPageLayout";
import LessonMarkdown from "@/app/learn/components/LessonMarkdown";
import {
  PYTHON_ACADEMY_CATEGORY,
  academyPythonTheory,
  academyTopicToLearnMeta,
  basicLessonHref,
} from "@/lib/content/learnPython";

type Params = { lesson: string };

function academyPythonTopics() {
  return academyPythonTheory(getAcademySubjectTopics("11th", "computer"));
}

export function generateStaticParams() {
  return academyPythonTopics().map((t) => ({ lesson: t.slug }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { lesson } = await props.params;
  const theory = academyPythonTopics();
  const meta = theory.find((t) => t.slug === lesson);
  if (!meta) notFound();

  const mdxPath = academyAbs(
    "11th",
    "computer",
    PYTHON_ACADEMY_CATEGORY,
    `${lesson}.mdx`,
  );

  const headingSeen = new Map<string, number>();
  const headingId = (text: string) => {
    const base = slugifyHeading(text);
    const count = (headingSeen.get(base) ?? 0) + 1;
    headingSeen.set(base, count);
    return count > 1 ? `${base}-${count}` : base;
  };

  const learnMeta = academyTopicToLearnMeta(meta);
  const topicsInCategory = theory.map(academyTopicToLearnMeta);
  const sideNavItems = theory.map((t) => ({
    label: t.frontmatter.title || t.slug,
    href: basicLessonHref(t.slug),
    active: t.slug === lesson,
  }));

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    const missingMarkdown = `## Content coming soon\n\nCreate this file to publish the lesson:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
    return (
      <LessonPageLayout
        sectionLabel="Python"
        sectionSlug="python"
        categorySlug="basic"
        topicsInCategory={topicsInCategory}
        currentTopicSlug={lesson}
        meta={learnMeta}
        markdown={missingMarkdown}
        sideNavItems={sideNavItems}
        backHref="/learn/python"
        sidebarKicker="Python"
        sidebarTitle="Basic Level"
        variant="academy"
      >
        <LessonMarkdown markdown={missingMarkdown} headingId={headingId} />
      </LessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <LessonPageLayout
      sectionLabel="Python"
      sectionSlug="python"
      categorySlug="basic"
      topicsInCategory={topicsInCategory}
      currentTopicSlug={lesson}
      meta={learnMeta}
      markdown={content}
      sideNavItems={sideNavItems}
      backHref="/learn/python"
      sidebarKicker="Python"
      sidebarTitle="Basic Level"
      variant="academy"
    >
      <LessonMarkdown markdown={content} headingId={headingId} />
    </LessonPageLayout>
  );
}
