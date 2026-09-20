import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";
import { getLearnSectionTopics } from "@/lib/content/ai-ml";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/ai-ml/components/LessonPageLayout";
import LessonMarkdown from "@/app/ai-ml/components/LessonMarkdown";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getLearnSectionTopics("generative-ai-llms");
  return topics
    .filter((t) => !!t.frontmatter.category)
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;

  const topics = getLearnSectionTopics("generative-ai-llms");
  const meta = topics.find(
    (t) => t.slug === topic && (t.frontmatter.category ?? "") === slug,
  );
  if (!meta) notFound();

  const mdxPath = path.join(
    process.cwd(),
    "content",
    "learn",
    "generative-ai-llms",
    slug,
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
        sectionLabel="Generative AI"
        sectionSlug="generative-ai-llms"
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

  return (
    <LessonPageLayout
      sectionLabel="Generative AI"
      sectionSlug="generative-ai-llms"
      categorySlug={slug}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={topic}
      meta={meta}
      markdown={content}
    >
      <LessonMarkdown markdown={content} headingId={headingId} />
    </LessonPageLayout>
  );
}
