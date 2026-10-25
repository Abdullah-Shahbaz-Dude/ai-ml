import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import { slugifyHeading } from "@/lib/slugifyHeading";
import {
  createAiMlTopicMetadata,
  createAiMlBreadcrumbSchema,
} from "@/lib/content/ai-ml";
import LessonPageLayout from "@/app/ai-ml/components/LessonPageLayout";
import { getLearnLessonVideo } from "@/lib/content/learnVideos";
import LessonMarkdown from "@/app/ai-ml/components/LessonMarkdown";
import {
  BASIC_CATEGORY,
  advancedLearnTopics,
  intermediateLearnTopics,
  learnLessonHref,
  pythonLevelLabel,
  pythonTopicLevel,
} from "@/lib/content/learnPython";
import {
  getPythonLearnTopics,
  pythonTopicFilePath,
} from "@/lib/content/learnPythonContent";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getPythonLearnTopics();
  return topics
    .filter(
      (t) =>
        !!t.frontmatter.category && t.frontmatter.category !== BASIC_CATEGORY,
    )
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug, topic } = await props.params;
  return createAiMlTopicMetadata("python", "Python for AI", slug, topic);
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;
  if (slug === BASIC_CATEGORY) notFound();

  const topics = getPythonLearnTopics();
  const meta = topics.find(
    (t) => t.slug === topic && (t.frontmatter.category ?? "") === slug,
  );
  if (!meta) notFound();

  const mdxPath = pythonTopicFilePath(meta);

  const level = pythonTopicLevel(meta);
  const levelTopics =
    level === "intermediate"
      ? intermediateLearnTopics(topics)
      : level === "advanced"
        ? advancedLearnTopics(topics)
        : topics.filter((t) => (t.frontmatter.category ?? "") === slug);

  const sideNavItems = levelTopics.map((t) => ({
    label: t.frontmatter.title || t.slug,
    href: learnLessonHref(t.frontmatter.category ?? slug, t.slug),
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
    video: getLearnLessonVideo(
      "python",
      slug,
      topic,
      meta?.frontmatter.title || topic,
    ),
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

  const schema = createAiMlBreadcrumbSchema(
    "python",
    "Python for AI",
    slug,
    topic,
    meta?.frontmatter.title || topic,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <LessonPageLayout {...layoutProps} markdown={content}>
        <LessonMarkdown markdown={content} headingId={headingId} />
      </LessonPageLayout>
    </>
  );
}
