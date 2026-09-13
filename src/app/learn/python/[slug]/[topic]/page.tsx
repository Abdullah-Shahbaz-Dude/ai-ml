import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";
import { getLearnSectionTopics } from "@/lib/content/learn";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/learn/components/LessonPageLayout";
import LessonMarkdown from "@/app/learn/components/LessonMarkdown";
import {
  advancedLearnTopics,
  intermediateLearnTopics,
  learnLessonHref,
  pythonLevelForCategory,
  pythonLevelLabel,
} from "@/lib/content/learnPython";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getLearnSectionTopics("python");
  return topics
    .filter((t) => !!t.frontmatter.category)
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;

  const topics = getLearnSectionTopics("python");
  const meta = topics.find(
    (t) => t.slug === topic && (t.frontmatter.category ?? "") === slug,
  );
  if (!meta) notFound();

  const mdxPath = path.join(
    process.cwd(),
    "content",
    "learn",
    "python",
    slug,
    `${topic}.mdx`,
  );

  const level = pythonLevelForCategory(slug);
  const levelTopics =
    level === "intermediate"
      ? intermediateLearnTopics(topics)
      : level === "advanced"
        ? advancedLearnTopics(topics)
        : topics.filter((t) => (t.frontmatter.category ?? "") === slug);

  const sideNavItems = levelTopics.map((t) => ({
    label: t.frontmatter.title || t.slug,
    href: learnLessonHref(t.frontmatter.category ?? slug, t.slug),
    active:
      t.slug === topic && (t.frontmatter.category ?? "") === slug,
  }));

  const headingSeen = new Map<string, number>();
  const headingId = (text: string) => {
    const base = slugifyHeading(text);
    const count = (headingSeen.get(base) ?? 0) + 1;
    headingSeen.set(base, count);
    return count > 1 ? `${base}-${count}` : base;
  };

  const layoutProps = {
    sectionLabel: "Python",
    sectionSlug: "python",
    categorySlug: slug,
    topicsInCategory: levelTopics,
    currentTopicSlug: topic,
    meta,
    sideNavItems,
    backHref: "/learn/python" as const,
    sidebarKicker: "Python",
    sidebarTitle: level ? pythonLevelLabel(level) : slug,
    variant: "academy" as const,
  };

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    const missingMarkdown = `## Content coming soon\n\nCreate this file to publish the lesson:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
    return (
      <LessonPageLayout {...layoutProps} markdown={missingMarkdown}>
        <LessonMarkdown markdown={missingMarkdown} headingId={headingId} />
      </LessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <LessonPageLayout {...layoutProps} markdown={content}>
      <LessonMarkdown markdown={content} headingId={headingId} />
    </LessonPageLayout>
  );
}
