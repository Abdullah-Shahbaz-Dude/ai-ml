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
import {
  splitMarkdownSubtopics,
  type SubtopicSection,
} from "@/lib/content/academySubtopics";
import AcademyLessonPageLayout, {
  type AcademyReaderTab,
} from "@/app/academy/components/AcademyLessonPageLayout";
import type { Metadata } from "next";
import AcademyLessonMarkdownClient from "@/app/academy/components/AcademyLessonMarkdownClient";
import type { ExerciseQuestion } from "@/app/academy/components/exerciseQuestions";

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
};

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { grade, subject, module, lesson } = await props.params;
  const gradeFormatted = grade.toUpperCase();
  const subjectFormatted = subject.charAt(0).toUpperCase() + subject.slice(1);
  const lessonClean = lesson
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const moduleClean = module
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: `${lessonClean} • Class ${gradeFormatted} ${subjectFormatted}`,
    description: `Complete textbook theory, derived formulas, solved examples, and numerical exercises for ${lessonClean} (${moduleClean}) in Class ${gradeFormatted} ${subjectFormatted}. FBISE and Punjab Board curriculum.`,
    keywords: [
      lessonClean,
      moduleClean,
      `Class ${gradeFormatted} ${subjectFormatted}`,
      `${subjectFormatted} numericals`,
      "FBISE Federal Board",
      "Punjab Textbook Board",
      "Theory of Intelligence",
    ],
    openGraph: {
      title: `${lessonClean} • Class ${gradeFormatted} ${subjectFormatted} Textbook & Exercises`,
      description: `Complete theory, derivations, and board exam numerical solutions for ${lessonClean}.`,
      type: "article",
    },
  };
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson } = await props.params;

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

  const initialTab: AcademyReaderTab = isExerciseUrl ? "exercise" : "theory";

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

  // Subtopics segmentation
  const subtopics = splitMarkdownSubtopics(
    theoryContent,
    exerciseData.questions,
    examples,
    subject,
  );

  return (
    <AcademyLessonPageLayout
      grade={grade}
      subject={subject}
      categorySlug={module}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={onDiskLesson}
      meta={meta}
      markdown={theoryContent}
      initialTab={initialTab}
      exerciseQuestions={exerciseData.questions}
      exerciseMarkdown={exerciseData.exerciseMarkdown}
      exerciseSlug={exerciseData.exerciseSlug}
      examples={examples}
      video={video}
      textbookMarkdown={textbookMarkdown}
      subtopics={subtopics}
    >
      <AcademyLessonMarkdownClient markdown={theoryContent} />
    </AcademyLessonPageLayout>
  );
}
