import fs from "node:fs";
import path from "node:path";
import { parseLearnFrontmatter } from "@/lib/content/learn";
import {
  BACKEND_BASIC_CATEGORY,
  type BackendLearnTopic,
  type BackendLevel,
  backendLevelForCategory,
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
  level: BackendLevel,
): BackendLearnTopic {
  const raw = fs.readFileSync(filePath, "utf8");
  const frontmatter = parseLearnFrontmatter(raw);
  if (!frontmatter.category) frontmatter.category = category;
  if (!frontmatter.title) frontmatter.title = slug;
  return { slug, frontmatter, level, filePath };
}

export function getBackendLearnTopics(): BackendLearnTopic[] {
  const topics: BackendLearnTopic[] = [];

  const basicDir = path.join(BACKEND_CONTENT_ROOT, "basic");
  if (fs.existsSync(basicDir)) {
    for (const file of fs.readdirSync(basicDir, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith(".mdx")) continue;
      const slug = file.name.replace(/\.mdx?$/, "");
      topics.push(
        readMdxTopic(
          path.join(basicDir, file.name),
          slug,
          BACKEND_BASIC_CATEGORY,
          "basic",
        ),
      );
    }
  }

  for (const level of ["intermediate", "advanced"] as const) {
    const levelDir = path.join(BACKEND_CONTENT_ROOT, level);
    if (!fs.existsSync(levelDir)) continue;
    for (const entry of fs.readdirSync(levelDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
      const catDir = path.join(levelDir, entry.name);
      for (const file of fs.readdirSync(catDir, { withFileTypes: true })) {
        if (!file.isFile() || !file.name.endsWith(".mdx")) continue;
        const slug = file.name.replace(/\.mdx?$/, "");
        topics.push(
          readMdxTopic(path.join(catDir, file.name), slug, entry.name, level),
        );
      }
    }
  }

  return topics;
}

export function backendTopicFilePath(topic: BackendLearnTopic): string {
  if (topic.filePath) return topic.filePath;
  const category = topic.frontmatter.category ?? "";
  const level = topic.level ?? backendLevelForCategory(category);
  if (level === "basic") {
    return path.join(BACKEND_CONTENT_ROOT, "basic", `${topic.slug}.mdx`);
  }
  if (level === "intermediate" || level === "advanced") {
    return path.join(
      BACKEND_CONTENT_ROOT,
      level,
      category,
      `${topic.slug}.mdx`,
    );
  }
  return path.join(BACKEND_CONTENT_ROOT, category, `${topic.slug}.mdx`);
}
