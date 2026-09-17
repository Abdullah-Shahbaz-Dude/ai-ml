import { notFound } from "next/navigation";
import fs from "node:fs/promises";
import { slugifyHeading } from "@/lib/slugifyHeading";
import LessonPageLayout from "@/app/learn/components/LessonPageLayout";
import { getLearnLessonVideo } from "@/lib/content/learnVideos";
import LessonMarkdown from "@/app/learn/components/LessonMarkdown";
import {
  basicLearnTopics,
  basicLessonHref,
} from "@/lib/content/learnPython";
import {
  getPythonLearnTopics,
  pythonTopicFilePath,
} from "@/lib/content/learnPythonContent";

type Params = { lesson: string };

function basicPythonTopics() {
  return basicLearnTopics(getPythonLearnTopics());
}

export function generateStaticParams() {
  return basicPythonTopics().map((t) => ({ lesson: t.slug }));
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
    backHref: "/learn/python" as const,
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

  return (
    <LessonPageLayout {...layoutProps} markdown={content}>
      <LessonMarkdown markdown={content} headingId={headingId} />
    </LessonPageLayout>
  );
}
