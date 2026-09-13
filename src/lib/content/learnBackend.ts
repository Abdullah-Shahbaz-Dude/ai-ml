import type { LearnTopicMeta } from "@/lib/content/learn";

export const BACKEND_BASIC_CATEGORY = "basic";

export type BackendLevel = "basic" | "intermediate" | "advanced";

export type BackendLearnTopic = LearnTopicMeta & {
  level: BackendLevel;
  filePath: string;
};

export const INTERMEDIATE_CATEGORIES = [
  "traffic-scale",
  "deployments",
  "messaging",
  "data",
  "observability",
  "security",
  "infra",
] as const;

export const ADVANCED_CATEGORIES = [
  "distributed",
  "runtime",
  "incidents",
  "security-advanced",
] as const;

export function backendLevelForCategory(category: string): BackendLevel | null {
  if (category === BACKEND_BASIC_CATEGORY) return "basic";
  if ((INTERMEDIATE_CATEGORIES as readonly string[]).includes(category)) {
    return "intermediate";
  }
  if ((ADVANCED_CATEGORIES as readonly string[]).includes(category)) {
    return "advanced";
  }
  return null;
}

export function backendTopicLevel(topic: LearnTopicMeta): BackendLevel | null {
  if (
    "level" in topic &&
    typeof (topic as BackendLearnTopic).level === "string"
  ) {
    return (topic as BackendLearnTopic).level;
  }
  return backendLevelForCategory(topic.frontmatter.category ?? "");
}

export function basicBackendTopics<T extends LearnTopicMeta>(topics: T[]): T[] {
  return topics
    .filter((t) => t.frontmatter.category === BACKEND_BASIC_CATEGORY)
    .sort((a, b) => (a.frontmatter.order ?? 1e9) - (b.frontmatter.order ?? 1e9));
}

function categoryRank(category: string, preferred: readonly string[]) {
  const i = preferred.indexOf(category);
  return i === -1 ? preferred.length : i;
}

export function intermediateBackendTopics<T extends LearnTopicMeta>(
  topics: T[],
): T[] {
  return topics
    .filter((t) => backendTopicLevel(t) === "intermediate")
    .sort((a, b) => {
      const rank =
        categoryRank(a.frontmatter.category ?? "", INTERMEDIATE_CATEGORIES) -
        categoryRank(b.frontmatter.category ?? "", INTERMEDIATE_CATEGORIES);
      if (rank !== 0) return rank;
      return (a.frontmatter.order ?? 0) - (b.frontmatter.order ?? 0);
    });
}

export function advancedBackendTopics<T extends LearnTopicMeta>(
  topics: T[],
): T[] {
  return topics
    .filter((t) => backendTopicLevel(t) === "advanced")
    .sort((a, b) => {
      const rank =
        categoryRank(a.frontmatter.category ?? "", ADVANCED_CATEGORIES) -
        categoryRank(b.frontmatter.category ?? "", ADVANCED_CATEGORIES);
      if (rank !== 0) return rank;
      return (a.frontmatter.order ?? 0) - (b.frontmatter.order ?? 0);
    });
}

export function basicBackendLessonHref(slug: string): string {
  return `/learn/backend-engineering/basic/${slug}`;
}

export function backendLessonHref(category: string, slug: string): string {
  return `/learn/backend-engineering/${category}/${slug}`;
}

export function backendLevelLabel(level: BackendLevel): string {
  if (level === "basic") return "Basic Level";
  if (level === "intermediate") return "Intermediate";
  return "Advanced";
}
