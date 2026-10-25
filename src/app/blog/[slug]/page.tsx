import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getAllBlogSlugs } from "@/lib/content/blogData";
import BlogPostReaderClient from "./BlogPostReaderClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found",
    };
  }

  return buildPageMetadata({
    title: `${post.title} – Research Essay`,
    description: post.excerpt,
    path: `/blog/${slug}`,
    type: "article",
    keywords: post.tags,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt || post.publishedAt,
    authorName: post.author.name,
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      "@type": "Person",
      name: post.author.name,
      jobTitle: post.author.role,
    },
    publisher: {
      "@type": "Organization",
      name: "Theory of Intelligence",
      logo: {
        "@type": "ImageObject",
        url: "/icon.png",
      },
    },
    keywords: post.tags.join(", "),
    proficiencyLevel: post.difficulty,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BlogPostReaderClient post={post} />
    </>
  );
}
