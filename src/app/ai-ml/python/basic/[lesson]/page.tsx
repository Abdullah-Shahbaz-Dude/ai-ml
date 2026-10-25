import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/ai-ml/components/LessonPageLayout";
import { getLearnLessonVideo } from "@/lib/content/learnVideos";
import LessonMarkdown from "@/app/ai-ml/components/LessonMarkdown";
import { basicLearnTopics, basicLessonHref } from "@/lib/content/learnPython";
import {
  getPythonLearnTopics,
  pythonTopicFilePath,
} from "@/lib/content/learnPythonContent";

import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

type Params = { lesson: string };

function basicPythonTopics() {
  return basicLearnTopics(getPythonLearnTopics());
}

export function generateStaticParams() {
  return basicPythonTopics().map((t) => ({ lesson: t.slug }));
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lesson } = await props.params;
  const theory = basicPythonTopics();
  const meta = theory.find((t) => t.slug === lesson);
  if (!meta) {
    return { title: "Python Lesson Not Found" };
  }

  const rawTitle = meta.frontmatter.title || lesson.replace(/-/g, " ");
  const title = `${rawTitle} – Python Tutorial with Examples`;
  const summary =
    meta.frontmatter.description ||
    `Master ${rawTitle} in Python. First-principles tutorial covering syntax, memory mechanics, code examples, and interactive exercises on TOI.`;

  return buildPageMetadata({
    title,
    description: summary,
    path: `/ai-ml/python/basic/${lesson}`,
    type: "article",
    keywords: [
      rawTitle,
      "Python Basics",
      "Python Tutorial",
      ...(meta.frontmatter.tags ?? []),
    ],
  });
}

export default async function Page(props: { params: Promise<Params> }) {
  const { lesson } = await props.params;
  const theory = basicPythonTopics();
  const meta = theory.find((t) => t.slug === lesson);
  if (!meta) notFound();

  const mdxPath = pythonTopicFilePath(meta);

  const headingSeen = new Map<string, number>();
  const headingId = (text: string) => {
    const base = slugifyHeading(text);
    const count = (headingSeen.get(base) ?? 0) + 1;
    headingSeen.set(base, count);
    return count > 1 ? `${base}-${count}` : base;
  };

  const sideNavItems = theory.map((t) => ({
    label: t.frontmatter.title || t.slug,
    href: basicLessonHref(t.slug),
    active: t.slug === lesson,
  }));

  const layoutProps = {
    sectionLabel: "Python",
    sectionSlug: "python",
    categorySlug: "basic",
    topicsInCategory: theory,
    currentTopicSlug: lesson,
    meta,
    sideNavItems,
    backHref: "/ai-ml/python" as const,
    sidebarKicker: "Python",
    sidebarTitle: "Basic Level",
    variant: "academy" as const,
    video: getLearnLessonVideo(
      "python",
      "basic",
      lesson,
      meta.frontmatter.title || lesson,
    ),
  };

  let raw = "";
  try {
    raw = await fs.readFile(mdxPath, "utf8");
  } catch {
    const missingMarkdown = `## Content coming soon\n\nCreate this file to publish the lesson:\n\n\`\`\`\n${mdxPath}\n\`\`\``;
    return (
      <LessonPageLayout {...layoutProps} markdown={missingMarkdown}>
        <LessonMarkdown markdown={missingMarkdown} headingId={headingId} />
      </LessonPageLayout>
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Python Curriculum", path: "/ai-ml/python" },
    { name: meta.frontmatter.title || lesson, path: `/ai-ml/python/basic/${lesson}` },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.name,
          item: `https://www.theoryofintelligence.com${b.path}`,
        })),
      },
      {
        "@type": "LearningResource",
        name: meta.frontmatter.title || lesson,
        description:
          meta.frontmatter.description ||
          `Master ${meta.frontmatter.title || lesson} in Python on Theory of Intelligence.`,
        url: `https://www.theoryofintelligence.com/ai-ml/python/basic/${lesson}`,
        educationalLevel: "Beginner",
        learningResourceType: "Lesson",
        isAccessibleForFree: true,
        inLanguage: "en",
        author: {
          "@type": "Person",
          name: "Abdullah Shahbaz",
          url: "https://www.theoryofintelligence.com/about",
        },
        publisher: {
          "@type": "Organization",
          name: "Theory of Intelligence",
          url: "https://www.theoryofintelligence.com",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LessonPageLayout {...layoutProps} markdown={content}>
        <LessonMarkdown markdown={content} headingId={headingId} />
      </LessonPageLayout>
    </>
  );
}
