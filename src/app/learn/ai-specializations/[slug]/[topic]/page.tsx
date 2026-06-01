import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import { getLearnSectionTopics } from "@/lib/content/learn";
import LessonPageLayout, {
  slugifyHeading,
} from "@/app/learn/components/LessonPageLayout";

type Params = { slug: string; topic: string };

export function generateStaticParams() {
  const topics = getLearnSectionTopics("ai-specializations");
  return topics
    .filter((t) => !!t.frontmatter.category)
    .map((t) => ({
      slug: t.frontmatter.category as string,
      topic: t.slug,
    }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug, topic } = await props.params;

  const topics = getLearnSectionTopics("ai-specializations");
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
        <ReactMarkdown
          components={{
            h2: (props) => {
              const txt = String(props.children ?? "");
              return <h2 id={headingId(txt)}>{props.children}</h2>;
            },
            h3: (props) => {
              const txt = String(props.children ?? "");
              return <h3 id={headingId(txt)}>{props.children}</h3>;
            },
          }}
        >
          {missingMarkdown}
        </ReactMarkdown>
      </LessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <LessonPageLayout
      sectionLabel="AI Specializations"
      sectionSlug="ai-specializations"
      categorySlug={slug}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={topic}
      meta={meta}
      markdown={content}
    >
      <ReactMarkdown
        components={{
          h2: (props) => {
            const txt = String(props.children ?? "");
            return <h2 id={headingId(txt)}>{props.children}</h2>;
          },
          h3: (props) => {
            const txt = String(props.children ?? "");
            return <h3 id={headingId(txt)}>{props.children}</h3>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </LessonPageLayout>
  );
}
