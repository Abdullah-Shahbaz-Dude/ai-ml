import type { Metadata } from "next";

export const SITE_URL = "https://www.theoryofintelligence.com";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
}

/**
 * Builds standard, search-engine-optimized Next.js metadata.
 * Ensures a unique, non-cyclic canonical URL, OpenGraph tags, and Twitter cards.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  type = "website",
  publishedTime,
  modifiedTime,
  authorName = "Abdullah Shahbaz",
}: PageMetadataOptions): Metadata {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${cleanPath}`;
  const cleanDesc = description.replace(/\s+/g, " ").trim().slice(0, 160);

  return {
    title,
    description: cleanDesc,
    keywords: [
      ...keywords,
      "Theory of Intelligence",
      "TOI",
      "First Principles AI",
      "STEM Education",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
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
          url: "/apple-icon.png",
          width: 512,
          height: 512,
          alt: `${title} - Theory of Intelligence`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: cleanDesc,
      creator: "@TheoryOfIntel",
      images: ["/apple-icon.png"],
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
