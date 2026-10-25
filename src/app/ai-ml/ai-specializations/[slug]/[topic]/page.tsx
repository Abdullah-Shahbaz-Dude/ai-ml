import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";
import {
  getAiMlSectionTopics,
  createAiMlTopicMetadata,
  createAiMlBreadcrumbSchema,
} from "@/lib/content/ai-ml";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/ai-ml/components/LessonPageLayout";
import LessonMarkdown from "@/app/ai-ml/components/LessonMarkdown";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getAiMlSectionTopics("ai-specializations");
  return topics
    .filter((t) => !!t.frontmatter.category)
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug, topic } = await props.params;
  return createAiMlTopicMetadata(
    "ai-specializations",
    "AI Specializations",
    slug,
    topic,
  );
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;

  const topics = getAiMlSectionTopics("ai-specializations");
  const meta = topics.find((t) => t.slug === topic);
  if (!meta) notFound();

  if ((meta.frontmatter.category ?? "") !== slug) {
    notFound();
  }

  const mdxPath = path.join(
    process.cwd(),
    "content",
    "learn",
    "ai-specializations",
    `${topic}.mdx`,
  );

  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === slug,
  );

  const headingSeen = new Map<string, number>();
  const headingId = (text: string) => {
    const base = slugifyHeading(text);
    const count = (headingSeen.get(base) ?? 0) + 1;
    headingSeen.set(base, count);
    return count > 1 ? `${base}-${count}` : base;
  };

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    const missingMarkdown = `## Content coming soon\n\nCreate this file to publish the lesson:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
    return (
      <LessonPageLayout
        sectionLabel="AI Specializations"
        sectionSlug="ai-specializations"
        categorySlug={slug}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={topic}
        meta={meta}
        markdown={missingMarkdown}
      >
        <LessonMarkdown markdown={missingMarkdown} headingId={headingId} />
      </LessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  const schema = createAiMlBreadcrumbSchema(
    "ai-specializations",
    "AI Specializations",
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
      <LessonPageLayout
        sectionLabel="AI Specializations"
        sectionSlug="ai-specializations"
        categorySlug={slug}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={topic}
        meta={meta}
        markdown={content}
      >
        <LessonMarkdown markdown={content} headingId={headingId} />
      </LessonPageLayout>
    </>
  );
}
