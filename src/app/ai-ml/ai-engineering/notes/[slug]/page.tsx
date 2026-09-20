import { notFound } from "next/navigation";
import { getAiMlSectionTopics } from "@/lib/content/ai-ml";
import LearnTopicPage from "../../../LearnTopicPage";
import fs from "node:fs/promises";
import path from "node:path";
import ReactMarkdown from "react-markdown";

type Params = { slug: string };

export function generateStaticParams() {
  return getAiMlSectionTopics("ai-engineering").map((t) => ({ slug: t.slug }));
}

export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;

  const topics = getAiMlSectionTopics("ai-engineering");
  const meta = topics.find((t) => t.slug === slug);
  if (!meta) notFound();

  const mdxPath = path.join(
    process.cwd(),
    "content",
    "learn",
    "ai-engineering",
    `${slug}.mdx`,
  );

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    notFound();
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  function Content() {
    return <ReactMarkdown>{content}</ReactMarkdown>;
  }

  return (
    <LearnTopicPage
      sectionLabel="AI Engineering"
      meta={meta}
      Content={Content}
    />
  );
}
