import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CHANNEL = "https://www.youtube.com/@abdullahshahbazaiml";
const ROOT = join(process.cwd(), "content", "learn");
const OUT = join(ROOT, "videos");

function parseTitle(raw, fallback) {
  const m = raw.match(/^---[\s\S]*?title:\s*["']?(.+?)["']?\s*$/m);
  if (m?.[1]) return m[1].trim();
  return fallback
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function walkCourse(course) {
  const videos = {};
  const base = join(ROOT, course);
  if (!existsSync(base)) return videos;

  const entries = readdirSync(base, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith(".mdx")) {
      const slug = entry.name.replace(/\.mdx$/, "");
      if (slug === "overview" || slug === "guide") continue;
      const raw = readFileSync(join(base, entry.name), "utf8");
      const cat =
        raw.match(/^---[\s\S]*?category:\s*["']?([\w-]+)["']?/m)?.[1] ??
        "general";
      const key = `${cat}/${slug}`;
      videos[key] = {
        youtubeId: "",
        title: parseTitle(raw, slug),
      };
    }
  }

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const dir = join(base, entry.name);
    const files = readdirSync(dir, { withFileTypes: true }).filter(
      (f) => f.isFile() && f.name.endsWith(".mdx"),
    );
    for (const file of files) {
      const slug = file.name.replace(/\.mdx$/, "");
      const raw = readFileSync(join(dir, file.name), "utf8");
      const key = `${entry.name}/${slug}`;
      videos[key] = {
        youtubeId: "",
        title: parseTitle(raw, slug),
      };
    }
  }

  return videos;
}

/** Hardcoded chapter seeds for courses with little/no on-disk MDX yet. */
const HARDCODED = {
  "data-handling": [
    ["data-preprocessing", "Data Cleaning Fundamentals", "data-cleaning-fundamentals"],
    ["data-preprocessing", "Missing Data Strategies", "missing-data-strategies"],
    ["data-preprocessing", "Outlier Detection & Treatment", "outlier-detection-treatment"],
    ["feature-engineering", "Feature Selection Techniques", "feature-selection-techniques"],
    ["feature-engineering", "Advanced Feature Creation", "advanced-feature-creation"],
  ].map(([cat, title, slug]) => ({
    key: `${cat}/${slug}`,
    title,
  })),
  "software-engineering-for-ai": [
    { key: "overview/overview", title: "Software Engineering for AI" },
  ],
};

const COURSES = [
  "python",
  "math-for-ai",
  "deep-learning",
  "machine-learning",
  "data-handling",
  "ai-engineering",
  "backend-engineering",
  "software-engineering-for-ai",
];

mkdirSync(OUT, { recursive: true });

for (const course of COURSES) {
  const videos = walkCourse(course);
  for (const row of HARDCODED[course] ?? []) {
    if (!videos[row.key]) {
      videos[row.key] = { youtubeId: "", title: row.title };
    }
  }
  const payload = {
    channelUrl: CHANNEL,
    videos,
  };
  writeFileSync(join(OUT, `${course}.json`), JSON.stringify(payload, null, 2) + "\n");
  console.log(course, Object.keys(videos).length);
}
