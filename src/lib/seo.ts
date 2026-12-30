import type { Metadata } from "next";

export const DEFAULT_SITE_URL = "https://www.theoryofintelligence.com";

function normalizeCanonicalUrl(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, "");
  if (!trimmed) return DEFAULT_SITE_URL;
  // The production apex permanently redirects to www. Keep all SEO consumers
  // on the actual serving origin even if the environment still names the apex.
  if (/^(?:https?:\/\/)?(?:www\.)?theoryofintelligence\.com$/i.test(trimmed)) {
    return DEFAULT_SITE_URL;
  }
  return trimmed.startsWith("http://") || trimmed.startsWith("https://")
    ? trimmed
    : `https://${trimmed}`;
}

/**
 * Resolves the canonical public origin for SEO metadata, sitemaps, and robots.txt.
 * Never emits legacy domains or ephemeral preview URLs.
 */
export function getCanonicalSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (
    explicit &&
    !explicit.includes("abdullahshahbaz.com") &&
    !explicit.includes(".vercel.app")
  ) {
    return normalizeCanonicalUrl(explicit);
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = getCanonicalSiteUrl();

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  canonicalPath?: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
  noIndex?: boolean;
  follow?: boolean;
}

/**
 * Builds standard, search-engine-optimized Next.js metadata.
 * Ensures a unique, non-cyclic canonical URL, OpenGraph tags, Twitter cards, and robots controls.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  canonicalPath,
  keywords = [],
  type = "website",
  publishedTime,
  modifiedTime,
  authorName = "Abdullah Shahbaz",
  noIndex = false,
  follow = true,
}: PageMetadataOptions): Metadata {
  const targetPath = canonicalPath ?? path;
  const cleanPath =
    targetPath === "/"
      ? "/"
      : targetPath.startsWith("/")
        ? targetPath.replace(/\/+$/, "")
        : `/${targetPath.replace(/\/+$/, "")}`;
  const canonicalUrl = `${SITE_URL}${cleanPath === "/" ? "" : cleanPath}`;
  const normalizedDesc = description.replace(/\s+/g, " ").trim();
  const cleanDesc =
    normalizedDesc.length <= 155
      ? normalizedDesc
      : `${normalizedDesc.slice(0, 152).replace(/\s+\S*$/, "")}...`;
  const cleanTitle = title.replace(/\s*\|\s*Theory of Intelligence$/i, "").trim();
  const dedupedKeywords = Array.from(
    new Set([
      ...keywords,
      "Theory of Intelligence",
      "TOI",
      "First Principles AI",
      "STEM Education",
    ]),
  );

  return {
    title: cleanTitle,
    description: cleanDesc,
    keywords: dedupedKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow,
            googleBot: {
              index: false,
              follow,
            },
          },
        }
      : {}),
    openGraph: {
      title: cleanTitle,
      description: cleanDesc,
      url: canonicalUrl,
      type,
      siteName: "Theory of Intelligence",
      ...(type === "article" && publishedTime
        ? {
            publishedTime,
            modifiedTime: modifiedTime || publishedTime,
            authors: [authorName],
          }
        : {}),
      images: [
        {
          url: `${SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${cleanTitle} - Theory of Intelligence`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: cleanTitle,
      description: cleanDesc,
      creator: "@TheoryOfIntel",
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}

/**
 * Generates Schema.org BreadcrumbList JSON-LD object.
 */
export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${SITE_URL}${item.path.startsWith("/") ? "" : "/"}${item.path}`,
    })),
  };
}

/**
 * Generates Schema.org LearningResource JSON-LD object for educational lessons.
 */
export function buildLearningResourceSchema({
  title,
  description,
  path,
  educationalLevel = "Intermediate",
  learningResourceType = "Lesson",
  courseName,
}: {
  title: string;
  description: string;
  path: string;
  educationalLevel?: string;
  learningResourceType?: string;
  courseName?: string;
}) {
  const canonicalUrl = `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: title,
    description: description.slice(0, 160),
    url: canonicalUrl,
    educationalLevel,
    learningResourceType,
    isAccessibleForFree: true,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: "Abdullah Shahbaz",
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "Theory of Intelligence",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
    },
    ...(courseName
      ? {
          isPartOf: {
            "@type": "Course",
            name: courseName,
            provider: {
              "@type": "Organization",
              name: "Theory of Intelligence",
            },
          },
        }
      : {}),
  };
}
