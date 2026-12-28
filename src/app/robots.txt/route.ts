import { NextResponse } from "next/server";
import { getCanonicalSiteUrl } from "@/lib/seo";

export const dynamic = "force-static";

const DISALLOW_PATHS = [
  "/api/",
  "/auth/",
  "/account",
  "/login",
  "/signup",
  "/parent-report/",
  "/board-test-session",
];

function crawlerRuleBlock(agent: string): string[] {
  return [
    `User-agent: ${agent}`,
    "Allow: /",
    ...DISALLOW_PATHS.map((p) => `Disallow: ${p}`),
    "",
  ];
}

export async function GET() {
  const siteUrl = getCanonicalSiteUrl();

  const body = [
    "# Theory of Intelligence Robots Directive",
    ...crawlerRuleBlock("*"),
    "# Global Search Engines",
    ...crawlerRuleBlock("Googlebot"),
    ...crawlerRuleBlock("Bingbot"),
    ...crawlerRuleBlock("Applebot"),
    ...crawlerRuleBlock("DuckDuckBot"),
    ...crawlerRuleBlock("YandexBot"),
    "# AI Research & Discovery Crawlers",
    ...crawlerRuleBlock("GPTBot"),
    ...crawlerRuleBlock("ClaudeBot"),
    ...crawlerRuleBlock("PerplexityBot"),
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
