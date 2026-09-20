import type { AiMlTopicFrontmatter } from "@/lib/content/ai-ml";

export type BackendAiMlTopic = AiMlTopicFrontmatter & {
  filePath: string;
};

export const BACKEND_CATEGORIES = [
  {
    slug: "linux-and-operating-systems",
    title: "Linux & Operating Systems",
  },
  { slug: "networking-and-internet", title: "Networking & Internet" },
  { slug: "api-development", title: "API Development" },
  { slug: "fastapi", title: "FastAPI" },
  { slug: "databases", title: "Databases" },
  {
    slug: "authentication-and-security",
    title: "Authentication & Security",
  },
  { slug: "caching", title: "Caching" },
  { slug: "distributed-systems", title: "Distributed Systems" },
  { slug: "backend-architecture", title: "Backend Architecture" },
  {
    slug: "scalability-and-performance",
    title: "Scalability & Performance",
  },
  { slug: "deployment-and-devops", title: "Deployment & DevOps" },
  { slug: "cloud-engineering", title: "Cloud Engineering" },
  {
    slug: "monitoring-and-observability",
    title: "Monitoring & Observability",
  },
  {
    slug: "reliability-engineering-sre",
    title: "Reliability Engineering (SRE)",
  },
  {
    slug: "data-consistency-and-concurrency",
    title: "Data Consistency & Concurrency",
  },
] as const;

export type BackendCategorySlug = (typeof BACKEND_CATEGORIES)[number]["slug"];

const CATEGORY_SLUGS = new Set(BACKEND_CATEGORIES.map((c) => c.slug as string));

export function isBackendCategorySlug(
  slug: string,
): slug is BackendCategorySlug {
  return CATEGORY_SLUGS.has(slug);
}

export function backendCategoryTitle(slug: string): string {
  const found = BACKEND_CATEGORIES.find((c) => c.slug === slug);
  return found?.title ?? slug;
}

export function topicsInCategory<T extends AiMlTopicFrontmatter>(
  topics: T[],
  category: string,
): T[] {
  return topics
    .filter((t) => (t.frontmatter.category ?? "") === category)
    .sort(
      (a, b) => (a.frontmatter.order ?? 1e9) - (b.frontmatter.order ?? 1e9),
    );
}

export function backendLessonHref(category: string, slug: string): string {
  return `/ai-ml/backend-engineering/${category}/${slug}`;
}

export function backendTopicsByCategoryOrder<T extends LearnTopicMeta>(
  topics: T[],
): Array<{ slug: string; title: string; topics: T[] }> {
  return BACKEND_CATEGORIES.map((cat) => ({
    slug: cat.slug,
    title: cat.title,
    topics: topicsInCategory(topics, cat.slug),
  })).filter((g) => g.topics.length > 0);
}
