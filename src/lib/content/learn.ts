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
  "ai-specializations",
  "mlops-deployment",
  "dsa",
  "software-engineering-for-ai",
] as const;

export type LearnSectionSlug = (typeof LEARN_SECTIONS)[number];

function parseFrontmatter(raw: string): LearnTopicFrontmatter {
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
    }
  }

  return frontmatter;
}

export function getLearnSectionTopics(
  sectionSlug: string
): LearnTopicMeta[] {
  const baseDir = path.join(process.cwd(), "content", "learn", sectionSlug);
  if (!fs.existsSync(baseDir)) return [];

  const files = fs
    .readdirSync(baseDir)
    .filter((file) => file.endsWith(".mdx"));

  return files.map((file) => {
    const slug = file.replace(/\.mdx?$/, "");
    const fullPath = path.join(baseDir, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const frontmatter = parseFrontmatter(raw);
    if (!frontmatter.title) frontmatter.title = slug;
    return { slug, frontmatter };
  });
}
