import { NextResponse } from "next/server";

function normalizeSiteUrl(input: string) {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return trimmed;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const dynamic = "force-static";

function getSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit && !explicit.includes("abdullahshahbaz.com")) {
    return normalizeSiteUrl(explicit);
  }

  const vercelUrl = process.env.VERCEL_URL;
  if (vercelUrl && !vercelUrl.includes("abdullahshahbaz.com")) {
    return `https://${vercelUrl}`.replace(/\/$/, "");
  }

  return "https://www.theoryofintelligence.com";
}

export async function GET() {
  const siteUrl = getSiteUrl();

  const body = [
    "# Theory of Intelligence Robots Directive",
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/chat",
    "Disallow: /api/math",
    "Disallow: /api/paper-grader",
    "",
    "# Global Search Engines",
    "User-agent: Googlebot",
    "Allow: /",
    "",
    "User-agent: Bingbot",
    "Allow: /",
    "",
    "User-agent: Applebot",
    "Allow: /",
    "",
    "User-agent: DuckDuckBot",
    "Allow: /",
    "",
    "User-agent: YandexBot",
    "Allow: /",
    "",
    "# AI Research & Discovery Crawlers",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: ClaudeBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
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
