import fs from "node:fs";
import path from "node:path";

export type LearnTopicFrontmatter = {
  title: string;
  description: string;
  date?: string;
  readingTime?: string;
  tags?: string[];
  /** Math for AI: "calculus" | "linear-algebra" | "statistics" */
  category?: string;
  /** Order of this lesson within its category (1, 2, 3...). */
  order?: number;
  /** Order of the category/module in the index (1, 2, 3...). */
  categoryOrder?: number;
};

export type LearnTopicMeta = {
  slug: string;
  frontmatter: LearnTopicFrontmatter;
};

const LEARN_SECTIONS = [
  "python",
  "math-for-ai",
  "machine-learning",
  "deep-learning",
  "ai-engineering",
  "backend-engineering",
  "ai-specializations",
  "mlops-deployment",
  "dsa",
  "software-engineering-for-ai",
] as const;

export type LearnSectionSlug = (typeof LEARN_SECTIONS)[number];

export function parseLearnFrontmatter(raw: string): LearnTopicFrontmatter {
  const match = raw.match(/^---[\s\S]*?---/);
  const frontmatter: LearnTopicFrontmatter = {
    title: "",
    description: "",
  };

  if (match) {
    const fmBlock = match[0].replace(/^---/, "").replace(/---$/, "").trim();
    const lines = fmBlock.split("\n");
    for (const line of lines) {
      const [key, ...rest] = line.split(":");
      if (!key || rest.length === 0) continue;
      const value = rest.join(":").trim().replace(/^"|"$/g, "");
      if (key.trim() === "title") frontmatter.title = value;
      if (key.trim() === "description") frontmatter.description = value;
      if (key.trim() === "date") frontmatter.date = value;
      if (key.trim() === "readingTime") frontmatter.readingTime = value;
      if (key.trim() === "tags") {
        try {
          frontmatter.tags = JSON.parse(value) as string[];
        } catch {
          frontmatter.tags = [];
        }
      }
      if (key.trim() === "category") frontmatter.category = value;
      if (key.trim() === "order") {
        const n = Number(value);
        if (!Number.isNaN(n)) frontmatter.order = n;
      }
      if (key.trim() === "categoryOrder") {
        const n = Number(value);
        if (!Number.isNaN(n)) frontmatter.categoryOrder = n;
      }
    }
  }

  return frontmatter;
}

export function getLearnSectionTopics(sectionSlug: string): LearnTopicMeta[] {
  const baseDir = path.join(process.cwd(), "content", "learn", sectionSlug);
  if (!fs.existsSync(baseDir)) return [];

  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  const topics: LearnTopicMeta[] = [];

  // Flat files: content/learn/<section>/*.mdx
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith(".mdx")) continue;

    const slug = entry.name.replace(/\.mdx?$/, "");
    const fullPath = path.join(baseDir, entry.name);
    const raw = fs.readFileSync(fullPath, "utf8");
    const frontmatter = parseLearnFrontmatter(raw);
    if (!frontmatter.title) frontmatter.title = slug;
    topics.push({ slug, frontmatter });
  }

  // Folder categories: content/learn/<section>/<category>/*.mdx
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".")) continue;

    const categoryDir = path.join(baseDir, entry.name);
    const files = fs
      .readdirSync(categoryDir, { withFileTypes: true })
      .filter((f) => f.isFile() && f.name.endsWith(".mdx"));

    for (const file of files) {
      const slug = file.name.replace(/\.mdx?$/, "");
      const fullPath = path.join(categoryDir, file.name);
      const raw = fs.readFileSync(fullPath, "utf8");
      const frontmatter = parseLearnFrontmatter(raw);
      if (!frontmatter.category) frontmatter.category = entry.name;
      if (!frontmatter.title) frontmatter.title = slug;
      topics.push({ slug, frontmatter });
    }
  }

  return topics;
}
