import { notFound } from "next/navigation";
import fs from "node:fs/promises";

import {
  getAcademySubjectTopics,
  getModuleTextbookMarkdown,
} from "@/lib/content/academy";
import {
  academyAbs,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";
import {
  academyModuleUrlSlug,
  getAcademyLessonVideo,
} from "@/lib/content/academyVideos";
import {
  extractExamplesFromMarkdown,
  resolveAssociatedExercise,
  resolveAssociatedTheorySlug,
  type AcademyWorkedExample,
} from "@/lib/content/academyUnitContent";
import { splitMarkdownSubtopics } from "@/lib/content/academySubtopics";
import AcademyLessonPageLayout, {
  type AcademyReaderTab,
  type ChapterTopicBundle,
} from "@/app/academy/components/AcademyLessonPageLayout";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";

export type Crumb = { name: string; path: string };

type Props = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  /** Subject index URL; lesson URLs are `${baseHref}/${module}/${lesson}`. */
  baseHref?: string;
  /** Grade text shown in the reader breadcrumb and back label. */
  gradeLabel?: string;
  /** Breadcrumbs above the subject level (defaults to Home → Academy → Class). */
  parentCrumbs?: Crumb[];
  /** Education level for the LearningResource schema. */
  educationalLevel?: string;
};

/**
 * Adds a "coming soon" section for every planned subtopic (frontmatter `subtopics`)
 * that has no `### N.M.K` heading in the body yet, so skeleton topics still show
 * their full subtopic list. Written sections replace the placeholders automatically.
 */
function withPlannedSubtopics(
  body: string,
  title: string,
  reference?: string,
  subtopics?: string[],
): string {
  if (!subtopics || subtopics.length === 0) return body;
  const code = title.match(/^\s*(\d+\.\d+)\b/)?.[1];
  if (!code) return body;

  let markdown = body.trim();
  if (!markdown) {
    const refLine = reference ? `> **Book reference:** ${reference}\n\n` : "";
    markdown = `${refLine}## Introduction\n\n_Content coming soon._`;
  }

  subtopics.forEach((name, i) => {
    const number = `${code}.${i + 1}`;
    const written = new RegExp(`^###\\s+${number.replace(/\./g, "\\.")}\\s`, "m").test(markdown);
    if (!written) markdown += `\n\n### ${number} ${name}\n\n_Content coming soon._`;
  });
  return markdown;
}

/** Server-rendered academy reader shared by /academy and other academy-format tracks. */
export default async function AcademyLessonView({
  grade,
  subject,
  module,
  lesson,
  baseHref = `/academy/${grade}/${subject}`,
  gradeLabel = grade,
  parentCrumbs = [
    { name: "Home", path: "/" },
    { name: "STEM Academy", path: "/academy" },
    { name: `Class ${grade.toUpperCase()}`, path: `/academy/${grade}` },
  ],
  educationalLevel = `Class ${grade.toUpperCase()}`,
}: Props) {

  const topics = getAcademySubjectTopics(grade, subject);

  const onDiskModule = await resolveAcademyModuleDir(grade, subject, module);
  const unitDirAbs = academyAbs(grade, subject, onDiskModule);
  const onDiskLesson = await resolveAcademyLessonSlug(unitDirAbs, lesson);

  const meta = topics.find(
    (t) =>
      t.slug === onDiskLesson &&
      (t.frontmatter.category ?? "") === onDiskModule,
  );
  if (!meta) notFound();

  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
  );

  const isExerciseUrl =
    onDiskLesson.startsWith("exercise-") ||
    onDiskLesson.startsWith("questions-") ||
    onDiskLesson.startsWith("review-exercise");

  const initialTab: AcademyReaderTab = isExerciseUrl ? "exercise" : "unified";

  // Determine theory slug
  let theoryLessonSlug = onDiskLesson;
  if (isExerciseUrl) {
    const counterpart = resolveAssociatedTheorySlug(
      onDiskLesson,
      topicsInCategory.map((t) => t.slug),
    );
    if (counterpart) {
      theoryLessonSlug = counterpart;
    }
  }

  // Read Theory MDX
  let theoryContent = "";
  try {
    const theoryPath = academyAbs(
      grade,
      subject,
      onDiskModule,
      `${theoryLessonSlug}.mdx`,
    );
    const raw = await fs.readFile(theoryPath, "utf8");
    theoryContent = raw.replace(/^---[\s\S]*?---\s*/m, "");
  } catch {
    // If not found, fallback to onDiskLesson
    try {
      const fallbackPath = academyAbs(
        grade,
        subject,
        onDiskModule,
        `${onDiskLesson}.mdx`,
      );
      const raw = await fs.readFile(fallbackPath, "utf8");
      theoryContent = raw.replace(/^---[\s\S]*?---\s*/m, "");
    } catch {
      theoryContent = "## Content coming soon";
    }
  }

  // Planned subtopics from frontmatter become "coming soon" sections until written
  theoryContent = withPlannedSubtopics(
    theoryContent,
    String(meta.frontmatter.title ?? ""),
    meta.frontmatter.reference,
    meta.frontmatter.subtopics,
  );

  // Resolve Associated Exercise (questions & markdown)
  const exerciseData = await resolveAssociatedExercise(
    unitDirAbs,
    theoryLessonSlug,
    subject,
  );

  // Extract or load worked examples
  let examples: AcademyWorkedExample[] = extractExamplesFromMarkdown(theoryContent);

  // If no inline examples found, check if examples-*.mdx files exist in unitDirAbs
  if (examples.length === 0) {
    for (const exFile of ["examples-a.mdx", "examples-b.mdx", "examples.mdx"]) {
      try {
        const exRaw = await fs.readFile(`${unitDirAbs}/${exFile}`, "utf8");
        const clean = exRaw.replace(/^---[\s\S]*?---\s*/m, "");
        const extracted = extractExamplesFromMarkdown(clean);
        if (extracted.length > 0) {
          examples = extracted;
          break;
        }
      } catch {
        // ignore
      }
    }
  }

  // Video walkthrough
  const videoModuleSlug = academyModuleUrlSlug(module);
  const lessonTitle =
    String(meta.frontmatter.title ?? "").trim() || onDiskLesson;
  const video = getAcademyLessonVideo(
    grade,
    subject,
    videoModuleSlug,
    onDiskLesson,
    lessonTitle,
  );

  // Textbook
  const textbookMarkdown = await getModuleTextbookMarkdown(
    grade,
    subject,
    onDiskModule,
  );

  // Check for custom explanation MDX file
  let explanationMarkdown: string | null = null;
  const possibleExplanationFiles = [
    `${theoryLessonSlug}-explanation.mdx`,
    `${onDiskLesson}-explanation.mdx`,
    "explanation.mdx",
    `explanation-${theoryLessonSlug}.mdx`,
    `explanation-${onDiskLesson}.mdx`,
  ];
  for (const explFile of possibleExplanationFiles) {
    try {
      const explRaw = await fs.readFile(`${unitDirAbs}/${explFile}`, "utf8");
      explanationMarkdown = explRaw.replace(/^---[\s\S]*?---\s*/m, "").trim();
      if (explanationMarkdown) break;
    } catch {
      // ignore
    }
  }

  // Subtopics segmentation for the active topic
  const subtopics = splitMarkdownSubtopics(
    theoryContent,
    exerciseData.questions,
    examples,
    subject,
    explanationMarkdown,
  );

  // Load all theory topics in the chapter/unit so the Unified Guide scrolls through the entire chapter
  const isExerciseSlug = (slug: string) =>
    slug.startsWith("exercise-") ||
    slug.startsWith("exercise") ||
    slug.startsWith("review-exercise") ||
    slug.startsWith("questions-");

  const hasTheoryTopics = topicsInCategory.some(
    (t) =>
      !isExerciseSlug(t.slug) &&
      t.slug !== "explanation" &&
      !t.slug.endsWith("-explanation") &&
      !t.slug.startsWith("explanation-") &&
      t.slug !== "textbook" &&
      !t.slug.endsWith("-textbook") &&
      (t.frontmatter as any)?.hidden !== true,
  );

  const chapterTopicMetas = [...topicsInCategory]
    .sort((a, b) => {
      const aOrder = a.frontmatter.order;
      const bOrder = b.frontmatter.order;
      if (typeof aOrder === "number" || typeof bOrder === "number") {
        return (aOrder ?? 1e9) - (bOrder ?? 1e9);
      }
      return (a.frontmatter.title || a.slug).localeCompare(b.frontmatter.title || b.slug);
    })
    .filter((t) => {
      if (
        t.slug === "explanation" ||
        t.slug.endsWith("-explanation") ||
        t.slug.startsWith("explanation-") ||
        t.slug === "textbook" ||
        t.slug.endsWith("-textbook") ||
        (t.frontmatter as any)?.hidden === true
      ) {
        return false;
      }
      if (hasTheoryTopics && isExerciseSlug(t.slug)) {
        return false;
      }
      return true;
    });

  const chapterTopics: ChapterTopicBundle[] = await Promise.all(
    chapterTopicMetas.map(async (t) => {
      if (t.slug === theoryLessonSlug) {
        return {
          slug: t.slug,
          title: String(t.frontmatter.title ?? t.slug),
          description: t.frontmatter.description,
          markdown: theoryContent,
          subtopics,
          examples,
          exerciseQuestions: exerciseData.questions,
          exerciseMarkdown: exerciseData.exerciseMarkdown,
          exerciseSlug: exerciseData.exerciseSlug,
        };
      }

      let tMd = "";
      try {
        const raw = await fs.readFile(
          academyAbs(grade, subject, onDiskModule, `${t.slug}.mdx`),
          "utf8",
        );
        tMd = raw.replace(/^---[\s\S]*?---\s*/m, "");
      } catch {
        tMd = "## Content coming soon";
      }
      tMd = withPlannedSubtopics(
        tMd,
        String(t.frontmatter.title ?? ""),
        t.frontmatter.reference,
        t.frontmatter.subtopics,
      );
      const tExamples = extractExamplesFromMarkdown(tMd);
      const tExercise = await resolveAssociatedExercise(unitDirAbs, t.slug, subject);
      const tSubtopics = splitMarkdownSubtopics(
        tMd,
        tExercise.questions,
        tExamples,
        subject,
        null,
      );

      return {
        slug: t.slug,
        title: String(t.frontmatter.title ?? t.slug),
        description: t.frontmatter.description,
        markdown: tMd,
        subtopics: tSubtopics,
        examples: tExamples,
        exerciseQuestions: tExercise.questions,
        exerciseMarkdown: tExercise.exerciseMarkdown,
        exerciseSlug: tExercise.exerciseSlug,
      };
    }),
  );

  const lessonClean =
    meta?.frontmatter.title ||
    lesson.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const lessonPath = `${baseHref}/${module}/${lesson}`;
  const breadcrumbs = [
    ...parentCrumbs,
    { name: subject.charAt(0).toUpperCase() + subject.slice(1), path: baseHref },
    { name: lessonClean, path: lessonPath },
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
        name: `${lessonClean} • ${educationalLevel} ${subject.charAt(0).toUpperCase() + subject.slice(1)}`,
        description: `Complete textbook theory, derived formulas, solved examples, and numerical exercises for ${lessonClean}.`,
        url: `https://www.theoryofintelligence.com${lessonPath}`,
        educationalLevel,
        learningResourceType: "Lesson",
        isAccessibleForFree: true,
        inLanguage: "en",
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
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={theoryLessonSlug}
        chapterTopics={chapterTopics}
        meta={meta}
        markdown={theoryContent}
        explanationMarkdown={explanationMarkdown}
        initialTab={initialTab}
        exerciseQuestions={exerciseData.questions}
        exerciseMarkdown={exerciseData.exerciseMarkdown}
        exerciseSlug={exerciseData.exerciseSlug}
        examples={examples}
        video={video}
        textbookMarkdown={textbookMarkdown}
        subtopics={subtopics}
        baseHref={baseHref}
        gradeLabel={gradeLabel}
      >
        <AcademyLessonMarkdownClient markdown={theoryContent} />
      </AcademyLessonPageLayout>
    </>
  );
}
