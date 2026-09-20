import { redirect } from "next/navigation";
import { getBackendLearnTopics } from "@/lib/content/learnBackendContent";

type Params = { lesson: string };

/** Old /basic/:lesson URLs → new category paths. */
export default async function BasicLessonRedirect(props: {
  params: Promise<Params>;
}) {
  const { lesson } = await props.params;
  const topics = getBackendLearnTopics();
  const found = topics.find((t) => t.slug === lesson);
  if (found?.frontmatter.category) {
    redirect(
      `/learn/backend-engineering/${found.frontmatter.category}/${found.slug}`,
    );
  }
  // Common renames from the migration
  const aliases: Record<string, string> = {
    "jwt-oauth": "authentication-and-security/jwt",
    caching: "caching/caching-overview",
    "api-gateways": "networking-and-internet/api-gateway",
    "reverse-proxies": "networking-and-internet/reverse-proxies",
    "secret-management": "authentication-and-security/secrets-management",
    monitoring: "monitoring-and-observability/metrics",
    retries: "distributed-systems/retry-pattern",
    authentication: "authentication-and-security/authentication",
    "rate-limiting": "api-development/rate-limiting",
  };
  const alias = aliases[lesson];
  if (alias) redirect(`/learn/backend-engineering/${alias}`);
  redirect("/learn/backend-engineering");
}
