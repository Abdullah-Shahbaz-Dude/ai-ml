import fs from "node:fs";
import path from "node:path";
import { parseLearnFrontmatter } from "@/lib/content/ai-ml";
import {
  BACKEND_CATEGORIES,
  type BackendLearnTopic,
  isBackendCategorySlug,
} from "@/lib/content/learnBackend";

export const BACKEND_CONTENT_ROOT = path.join(
  process.cwd(),
  "content",
  "learn",
  "backend-engineering",
);

function readMdxTopic(
  filePath: string,
  slug: string,
  category: string,
): BackendLearnTopic {
  const raw = fs.readFileSync(filePath, "utf8");
  const frontmatter = parseLearnFrontmatter(raw);
  if (!frontmatter.category) frontmatter.category = category;
  if (!frontmatter.title) frontmatter.title = slug;
  return { slug, frontmatter, filePath };
}

export function getBackendLearnTopics(): BackendLearnTopic[] {
  const topics: BackendLearnTopic[] = [];

  for (const cat of BACKEND_CATEGORIES) {
    const catDir = path.join(BACKEND_CONTENT_ROOT, cat.slug);
    if (!fs.existsSync(catDir)) continue;
    for (const file of fs.readdirSync(catDir, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith(".mdx")) continue;
      const slug = file.name.replace(/\.mdx?$/, "");
      topics.push(readMdxTopic(path.join(catDir, file.name), slug, cat.slug));
    }
  }

  return topics;
}

export function backendTopicFilePath(topic: BackendLearnTopic): string {
  if (topic.filePath) return topic.filePath;
  const category = topic.frontmatter.category ?? "";
  if (isBackendCategorySlug(category)) {
    return path.join(BACKEND_CONTENT_ROOT, category, `${topic.slug}.mdx`);
  }
  return path.join(BACKEND_CONTENT_ROOT, category, `${topic.slug}.mdx`);
}
