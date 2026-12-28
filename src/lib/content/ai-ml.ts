import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";

export type AiMlTopicFrontmatter = {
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
  frontmatter: AiMlTopicFrontmatter;
};

const AI_ML_SECTIONS = [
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

export type AiMlSectionSlug = (typeof AI_ML_SECTIONS)[number];

export function parseAiMlFrontmatter(raw: string): AiMlTopicFrontmatter {
  const match = raw.match(/^---[\s\S]*?---/);
  const frontmatter: AiMlTopicFrontmatter = {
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

export function getAiMlSectionTopics(sectionSlug: string): LearnTopicMeta[] {
  const baseDir = path.join(process.cwd(), "content", "learn", sectionSlug);
  if (!fs.existsSync(baseDir)) return [];

  const entries = fs.readdirSync(baseDir, { withFileTypes: true });
  const topics: LearnTopicMeta[] = [];

  // Flat files: content/ai-ml/<section>/*.mdx
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith(".mdx")) continue;

    const slug = entry.name.replace(/\.mdx?$/, "");
    const fullPath = path.join(baseDir, entry.name);
    const raw = fs.readFileSync(fullPath, "utf8");
    const frontmatter = parseAiMlFrontmatter(raw);
    if (!frontmatter.title) frontmatter.title = slug;
    topics.push({ slug, frontmatter });
  }

  // Folder categories: content/ai-ml/<section>/<category>/*.mdx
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
      const frontmatter = parseAiMlFrontmatter(raw);
      if (!frontmatter.category) frontmatter.category = entry.name;
      if (!frontmatter.title) frontmatter.title = slug;
      topics.push({ slug, frontmatter });
    }
  }

  return topics;
}

export function createAiMlTopicMetadata(
  section: string,
  sectionTitle: string,
  slug: string,
  topic: string,
): Metadata {
  const topics = getAiMlSectionTopics(section);
  const meta = topics.find((t) => t.slug === topic);
  const title =
    meta?.frontmatter.title ||
    topic
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  const description =
    meta?.frontmatter.description ||
    `Master ${title} in the ${sectionTitle} curriculum on Theory of Intelligence (TOI). First-principles tutorials, math derivations, and hands-on code.`;
  const url = `https://www.theoryofintelligence.com/ai-ml/${section}/${slug}/${topic}`;

  return {
    title: `${title} – ${sectionTitle}`,
    description: description.slice(0, 160),
    keywords: [
      title,
      sectionTitle,
      "Artificial Intelligence",
      "Machine Learning",
      "Deep Learning",
      "Theory of Intelligence",
      "TOI",
      ...(meta?.frontmatter.tags ?? []),
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} – ${sectionTitle}`,
      description: description.slice(0, 160),
      url,
      type: "article",
      images: [
        {
          url: "https://www.theoryofintelligence.com/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${title} - Theory of Intelligence`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} – ${sectionTitle}`,
      description: description.slice(0, 160),
      images: ["https://www.theoryofintelligence.com/opengraph-image"],
    },
  };
}

export function createAiMlBreadcrumbSchema(
  section: string,
  sectionTitle: string,
  slug: string,
  topic: string,
  topicTitle: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.theoryofintelligence.com",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "AI & ML Curriculum",
        "item": "https://www.theoryofintelligence.com/ai-ml",
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": sectionTitle,
        "item": `https://www.theoryofintelligence.com/ai-ml/${section}`,
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": topicTitle,
        "item": `https://www.theoryofintelligence.com/ai-ml/${section}/${slug}/${topic}`,
      },
    ],
  };
}
