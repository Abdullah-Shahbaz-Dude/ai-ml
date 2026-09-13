import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/learn/components/LessonPageLayout";
import LessonMarkdown from "@/app/learn/components/LessonMarkdown";
import {
  BACKEND_BASIC_CATEGORY,
  advancedBackendTopics,
  backendLessonHref,
  backendLevelLabel,
  backendTopicLevel,
  intermediateBackendTopics,
} from "@/lib/content/learnBackend";
import {
  backendTopicFilePath,
  getBackendLearnTopics,
} from "@/lib/content/learnBackendContent";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getBackendLearnTopics();
  return topics
    .filter(
      (t) =>
        !!t.frontmatter.category &&
        t.frontmatter.category !== BACKEND_BASIC_CATEGORY,
    )
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;
  if (slug === BACKEND_BASIC_CATEGORY) notFound();

  const topics = getBackendLearnTopics();
  const meta = topics.find(
    (t) => t.slug === topic && (t.frontmatter.category ?? "") === slug,
  );
  if (!meta) notFound();

  const mdxPath = backendTopicFilePath(meta);
  const level = backendTopicLevel(meta);
  const levelTopics =
    level === "intermediate"
      ? intermediateBackendTopics(topics)
      : level === "advanced"
        ? advancedBackendTopics(topics)
        : topics.filter((t) => (t.frontmatter.category ?? "") === slug);

  const sideNavItems = levelTopics.map((t) => ({
    label: t.frontmatter.title || t.slug,
    href: backendLessonHref(t.frontmatter.category ?? slug, t.slug),
    active: t.slug === topic && (t.frontmatter.category ?? "") === slug,
  }));

  const headingSeen = new Map<string, number>();
  const headingId = (text: string) => {
    const base = slugifyHeading(text);
    const count = (headingSeen.get(base) ?? 0) + 1;
    headingSeen.set(base, count);
    return count > 1 ? `${base}-${count}` : base;
  };

  const layoutProps = {
    sectionLabel: "Backend",
    sectionSlug: "backend-engineering",
    categorySlug: slug,
    topicsInCategory: levelTopics,
    currentTopicSlug: topic,
    meta,
    sideNavItems,
    backHref: "/learn/backend-engineering" as const,
    sidebarKicker: "Backend",
    sidebarTitle: level ? backendLevelLabel(level) : slug,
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
