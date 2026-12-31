import { getAcademyChapterNavigation } from "@/lib/content/academyChapterNavigation";
import { getCanonicalSiteUrl } from "@/lib/seo";
import { notFound } from "next/navigation";

import {
  getAcademySubjectTopics,
  getModuleTextbookMarkdown,
  type AcademyTopicMeta,
} from "@/lib/content/academy";
import {
  academyTryReadUtf8,
  academyReaddir,
  publicExists,
  publicReaddir,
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
import { isNationalBoardReader } from "@/lib/content/academicReader";
import { isPublishedAcademySource } from "@/lib/content/academyIndexability";
import type { AcademicExerciseGroup } from "./AcademicChapterReader";
import { splitMarkdownSubtopics } from "@/lib/content/academySubtopics";
import AcademyLessonPageLayout, {
  type AcademyReaderTab,
  type ChapterTopicBundle,
} from "@/app/academy/components/AcademyLessonPageLayout";

export type Crumb = { name: string; path: string };

type Props = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  /** Subject index URL; lesson URLs are `${baseHref}/${module}/${lesson}`. */
  baseHref?: string;
  embeddedDashboard?: boolean;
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

const BOOK_PDF_CHAPTER_PAGES: Record<string, Record<string, number>> = {
  "12/math": {
    "01-graphical-representation-of-functions": 3,
    "02-further-differentiation": 36,
    "03-integration": 73,
    "04-differential-equations": 126,
    "05-analytical-geometry": 142,
    "06-conic-section": 165,
    "07-kinematics": 219,
    "08-numerical-method": 234,
    "09-inverse-trigonometric-functions-and-their-graphs": 256,
    "10-solution-of-trigonometric-equations": 276,
    "11-vector-valued-functions-and-their-differentiations": 288,
  },
};

const BOOK_PDF_LESSON_PAGES: Record<string, Record<string, number>> = {
  "12/math/01-graphical-representation-of-functions": {
    chapter: 3,
    "1-1-graph-of-quadratic-function-using-factors": 3,
    "1-2-predicting-a-quadratic-function-from-its-graph": 5,
    "exercise-1-1": 6,
    "1-3-algebraic-and-transcendental-functions": 6,
    "1-4-exponential-functions": 7,
    "1-5-hyperbolic-and-inverse-hyperbolic-functions": 11,
    "exercise-1-2": 16,
    "1-6-logarithmic-functions": 17,
    "1-7-modulus-function-and-its-graph": 20,
    "1-8-inverse-functions-and-transformations": 20,
    "exercise-1-3": 25,
    "1-9-exponential-and-logarithmic-equations": 26,
    "exercise-1-4": 30,
    "1-10-applications-of-functions": 31,
    "exercise-1-5": 35,
  },
};

function resolveBookPdfPage(
  gradeKey: string,
  subject: string,
  moduleSlug: string,
  lessonSlug: string,
  frontmatter: Record<string, unknown>,
): number | null {
  const fmPageRaw = frontmatter.bookPage;
  if (typeof fmPageRaw === "number" && Number.isFinite(fmPageRaw) && fmPageRaw > 0) {
    return Math.floor(fmPageRaw);
  }
  return (
    BOOK_PDF_LESSON_PAGES[`${gradeKey}/${subject}/${moduleSlug}`]?.[lessonSlug] ??
    BOOK_PDF_CHAPTER_PAGES[`${gradeKey}/${subject}`]?.[moduleSlug] ??
    null
  );
}

type PublicBookAssets = {
  basePdfUrl: string | null;
  scanImages: string[];
};

const publicBookAssetsCache = new Map<string, Promise<PublicBookAssets>>();
const chapterTopicBundleCache = new Map<string, Promise<ChapterTopicBundle>>();

async function discoverPublicBookAssets(
  grade: string,
  subject: string,
  gradeKey: string,
  onDiskModule: string,
  videoModuleSlug: string,
): Promise<PublicBookAssets> {
  const run = async (): Promise<PublicBookAssets> => {
    let basePdfUrl: string | null = null;
    let scanImages: string[] = [];
    const candidatePublicFolders = Array.from(
      new Set([onDiskModule, videoModuleSlug]),
    );

    for (const folder of candidatePublicFolders) {
      const publicRelBase = `/academy/${grade}/${subject}/${folder}`;
      if (publicExists("academy", grade, subject, folder, "book")) {
        try {
          const bookEntries = await publicReaddir(
            "academy",
            grade,
            subject,
            folder,
            "book",
          );
          const files = bookEntries
            .filter((e) => e.isFile())
            .map((e) => e.name)
            .sort((a, b) =>
              a.localeCompare(b, undefined, {
                numeric: true,
                sensitivity: "base",
              }),
            );
          const pdfFile = files.find((f) => /\.pdf$/i.test(f));
          if (pdfFile && !basePdfUrl) {
            basePdfUrl = `${publicRelBase}/book/${pdfFile}`;
          }
          const imgs = files.filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
          if (imgs.length > 0 && scanImages.length === 0) {
            scanImages = imgs.map((f) => `${publicRelBase}/book/${f}`);
          }
        } catch {
          // book/ subfolder optional
        }
      }
      if (!basePdfUrl) {
        for (const pdfCandidate of ["textbook.pdf", "book.pdf"]) {
          if (publicExists("academy", grade, subject, folder, pdfCandidate)) {
            basePdfUrl = `${publicRelBase}/${pdfCandidate}`;
            break;
          }
        }
      }
      if (basePdfUrl || scanImages.length > 0) break;
    }

    // Whole-book PDF under public/books/{subject}/{gradeNumber}.pdf (e.g. public/books/math/12.pdf)
    if (!basePdfUrl) {
      const wholeBookCandidates = [
        {
          rel: `/books/${subject}/${gradeKey}.pdf`,
          segments: ["books", subject, `${gradeKey}.pdf`] as const,
        },
        {
          rel: `/books/${subject}/${grade}.pdf`,
          segments: ["books", subject, `${grade}.pdf`] as const,
        },
      ];
      for (const candidate of wholeBookCandidates) {
        if (publicExists(...candidate.segments)) {
          basePdfUrl = candidate.rel;
          break;
        }
      }
    }

    return { basePdfUrl, scanImages };
  };

  if (process.env.NODE_ENV === "production") {
    const cacheKey = `${grade}/${subject}/${onDiskModule}/${videoModuleSlug}`;
    const cached = publicBookAssetsCache.get(cacheKey);
    if (cached) return cached;
    const pending = run();
    publicBookAssetsCache.set(cacheKey, pending);
    return pending;
  }

  return run();
}

async function getChapterTopicBundle(
  grade: string,
  subject: string,
  onDiskModule: string,
  t: AcademyTopicMeta,
  trackReader = false,
): Promise<ChapterTopicBundle> {
  const build = async (): Promise<ChapterTopicBundle> => {
    const raw = await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      `${t.slug}.mdx`,
    );
    let tMd = raw ? raw.replace(/^---[\s\S]*?---\s*/m, "") : "## Content coming soon";
    tMd = withPlannedSubtopics(
      tMd,
      String(t.frontmatter.title ?? ""),
      t.frontmatter.reference,
      t.frontmatter.subtopics,
    );
    const tExamples = extractExamplesFromMarkdown(tMd);
    const tExercise = await resolveAssociatedExercise(
      grade,
      subject,
      onDiskModule,
      t.slug,
      raw ?? undefined,
    );
    const chapter5Bundle = grade === "11th" && subject === "math" && academyModuleUrlSlug(onDiskModule) === "partial-fractions";
    let tExplanation: string | null = null;
    if (trackReader || chapter5Bundle || isNationalBoardReader(grade, subject, onDiskModule)) {
      for (const file of [`${t.slug}-explanation.mdx`, "explanation.mdx", `explanation-${t.slug}.mdx`]) {
        const explanation = await academyTryReadUtf8(grade, subject, onDiskModule, file);
        if (explanation) {
          tExplanation = explanation.replace(/^---[\s\S]*?---\s*/m, "").trim() || null;
          if (tExplanation) break;
        }
      }
    }
    const tSubtopics = splitMarkdownSubtopics(
      tMd,
      tExercise.questions,
      tExamples,
      subject,
      tExplanation,
      { grade, subject, module: onDiskModule, lesson: t.slug },
    );

    return {
      slug: t.slug,
      title: String(t.frontmatter.title ?? t.slug),
      description: t.frontmatter.description,
      printableNotesPublished: isPublishedAcademySource(raw, "lesson"),
      markdown: tMd,
      subtopics: tSubtopics,
      examples: tExamples,
      exerciseQuestions: tExercise.questions,
      exerciseMarkdown: tExercise.exerciseMarkdown,
      exerciseSlug: tExercise.exerciseSlug,
      ...(trackReader || chapter5Bundle || isNationalBoardReader(grade, subject, onDiskModule) ? {
        explanationMarkdown: tExplanation,
        video: getAcademyLessonVideo(grade, subject, academyModuleUrlSlug(onDiskModule), t.slug, String(t.frontmatter.title ?? t.slug)),
      } : {}),
    };
  };

  if (process.env.NODE_ENV === "production") {
    const cacheKey = `${grade}/${subject}/${onDiskModule}/${t.slug}`;
    const cached = chapterTopicBundleCache.get(cacheKey);
    if (cached) return cached;
    const pending = build();
    chapterTopicBundleCache.set(cacheKey, pending);
    return pending;
  }

  return build();
}

/** Server-rendered academy reader shared by /academy and other academy-format tracks. */
export default async function AcademyLessonView({
  grade,
  subject,
  module,
  lesson,
  baseHref = `/academy/${grade}/${subject}`,
  embeddedDashboard = false,
  gradeLabel = grade,
  parentCrumbs = [
    { name: "Home", path: "/" },
    { name: "STEM Academy", path: "/academy" },
    { name: `Class ${grade.toUpperCase()}`, path: `/academy/${grade}` },
  ],
  educationalLevel = `Class ${grade.toUpperCase()}`,
}: Props) {

  const trackReader = baseHref.startsWith("/ai-ml/");
  const topics = getAcademySubjectTopics(grade, subject);

  const onDiskModule = await resolveAcademyModuleDir(grade, subject, module);
  const onDiskLesson = await resolveAcademyLessonSlug(
    grade,
    subject,
    onDiskModule,
    lesson,
  );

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
  const theoryFileRaw = await academyTryReadUtf8(
    grade,
    subject,
    onDiskModule,
    `${theoryLessonSlug}.mdx`,
  );
  let theoryContent = "";
  if (theoryFileRaw !== null) {
    theoryContent = theoryFileRaw.replace(/^---[\s\S]*?---\s*/m, "");
  } else {
    const fallbackRaw = await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      `${onDiskLesson}.mdx`,
    );
    theoryContent = fallbackRaw
      ? fallbackRaw.replace(/^---[\s\S]*?---\s*/m, "")
      : "## Content coming soon";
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
    grade,
    subject,
    onDiskModule,
    isExerciseUrl ? onDiskLesson : theoryLessonSlug,
    isExerciseUrl ? undefined : theoryFileRaw ?? undefined,
  );

  // Extract or load worked examples
  let examples: AcademyWorkedExample[] = extractExamplesFromMarkdown(theoryContent);

  // If no inline examples found, check if examples-*.mdx files exist in the unit directory
  if (examples.length === 0) {
    for (const exFile of ["examples-a.mdx", "examples-b.mdx", "examples.mdx"]) {
      const exRaw = await academyTryReadUtf8(
        grade,
        subject,
        onDiskModule,
        exFile,
      );
      if (!exRaw) continue;
      const clean = exRaw.replace(/^---[\s\S]*?---\s*/m, "");
      const extracted = extractExamplesFromMarkdown(clean);
      if (extracted.length > 0) {
        examples = extracted;
        break;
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

  // Textbook markdown
  const textbookMarkdown = await getModuleTextbookMarkdown(
    grade,
    subject,
    onDiskModule,
  );

  // Auto-discover real textbook PDF or scanned images in public/academy/.../book/ or public/books/{subject}/{grade}.pdf
  const gradeKey = grade.replace(/\D+/g, "") || grade;
  const publicBookAssets = await discoverPublicBookAssets(
    grade,
    subject,
    gradeKey,
    onDiskModule,
    videoModuleSlug,
  );
  let textbookPdfUrl = publicBookAssets.basePdfUrl;
  const textbookScanImages = publicBookAssets.scanImages;

  // Open exact chapter/section page when viewing a book PDF
  if (textbookPdfUrl && !textbookPdfUrl.includes("#page=")) {
    const bookPage = resolveBookPdfPage(
      gradeKey,
      subject,
      onDiskModule,
      onDiskLesson,
      meta.frontmatter as Record<string, unknown>,
    );
    if (bookPage && bookPage > 0) {
      textbookPdfUrl = `${textbookPdfUrl}#page=${bookPage}`;
    }
  }

  const textbookScanFolderHint = `public/books/${subject}/${gradeKey}.pdf`;

  // Check for custom explanation MDX file
  let explanationMarkdown: string | null = null;
  const possibleExplanationFiles = Array.from(
    new Set([
      `${theoryLessonSlug}-explanation.mdx`,
      `${onDiskLesson}-explanation.mdx`,
      "explanation.mdx",
      `explanation-${theoryLessonSlug}.mdx`,
      `explanation-${onDiskLesson}.mdx`,
    ]),
  );
  for (const explFile of possibleExplanationFiles) {
    const explRaw = await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      explFile,
    );
    if (!explRaw) continue;
    explanationMarkdown = explRaw.replace(/^---[\s\S]*?---\s*/m, "").trim();
    if (explanationMarkdown) break;
  }

  // Subtopics segmentation for the active topic
  const subtopics = splitMarkdownSubtopics(
    theoryContent,
    exerciseData.questions,
    examples,
    subject,
    explanationMarkdown,
    { grade, subject, module: onDiskModule, lesson: theoryLessonSlug },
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
          printableNotesPublished: isPublishedAcademySource(theoryFileRaw, "lesson"),
          markdown: theoryContent,
          subtopics,
          examples,
          exerciseQuestions: exerciseData.questions,
          exerciseMarkdown: exerciseData.exerciseMarkdown,
          exerciseSlug: exerciseData.exerciseSlug,
          explanationMarkdown,
          video,
        };
      }

      return getChapterTopicBundle(
        grade,
        subject,
        onDiskModule,
        t,
        trackReader,
      );
    }),
  );

  // Discover remaining chapter-level exercise manifests (e.g. physics short answers and numerical problems).
  // Reuse already-associated groups rather than serializing their solutions twice.
  const chapterExercises: AcademicExerciseGroup[] = [];
  if ((trackReader || isNationalBoardReader(grade, subject, onDiskModule)) && !(grade === "11th" && subject === "math" && academyModuleUrlSlug(onDiskModule) === "partial-fractions") && initialTab !== "exercise") {
    const seen = new Set(chapterTopics.map(topic => topic.exerciseSlug).filter(Boolean));
    const entries = await academyReaddir(grade, subject, onDiskModule).catch(() => []);
    const slugs = entries.filter(entry => entry.isFile() && entry.name.endsWith(".questions.json")).map(entry => entry.name.replace(/\.questions\.json$/, ""));
    const results = await Promise.all(slugs.filter(slug => !seen.has(slug)).map(async slug => {
      const item = await resolveAssociatedExercise(grade, subject, onDiskModule, slug);
      return { slug, label: /^exercise-\d+-\d+$/.test(slug) ? "Exercise " + slug.slice(9).replace(/-/g, ".") : slug.replace(/^questions-/, "").split("-").map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(" "), questions: item.questions ?? [], markdown: item.exerciseMarkdown };
    }));
    chapterExercises.push(...results.filter(item => item.questions.length || item.markdown));
  }

  const lessonClean =
    meta?.frontmatter.title ||
    lesson.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const lessonPath = `${baseHref}/${module}/${lesson}`;
  const breadcrumbs = [
    ...parentCrumbs,
    { name: subject.charAt(0).toUpperCase() + subject.slice(1), path: baseHref },
    { name: lessonClean, path: lessonPath },
  ];

  const siteUrl = getCanonicalSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: b.name,
          item: `${siteUrl}${b.path}`,
        })),
      },
      {
        "@type": "LearningResource",
        name: `${lessonClean} • ${educationalLevel} ${subject.charAt(0).toUpperCase() + subject.slice(1)}`,
        description: `Study material for ${lessonClean}, including the available explanations and textbook practice.`,
        url: `${siteUrl}${lessonPath}`,
        educationalLevel,
        learningResourceType: "Lesson",
        isAccessibleForFree: true,
        inLanguage: "en",
        publisher: {
          "@type": "Organization",
          name: "Theory of Intelligence",
          url: siteUrl,
        },
      },
    ],
  };

  return (
    <>
      {!embeddedDashboard && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />}
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics, baseHref)}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={theoryLessonSlug}
        chapterTopics={chapterTopics}
        chapterExercises={chapterExercises}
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
        textbookPdfUrl={textbookPdfUrl}
        textbookScanImages={textbookScanImages}
        textbookScanFolderHint={textbookScanFolderHint}
        subtopics={subtopics}
        baseHref={baseHref}
        embeddedDashboard={embeddedDashboard}
        gradeLabel={gradeLabel}
        printableNotesOrigin={
          !isExerciseUrl &&
          !/^(?:textbook(?:-|$)|explanation(?:-|$))/.test(theoryLessonSlug) &&
          !/-(?:textbook|explanation)$/.test(theoryLessonSlug) &&
          (baseHref === `/academy/${grade}/${subject}` || embeddedDashboard) &&
          (isNationalBoardReader(grade, subject, onDiskModule) ||
            (grade === "11th" && subject === "math" && videoModuleSlug === "partial-fractions")) &&
          isPublishedAcademySource(theoryFileRaw, "lesson")
            ? siteUrl
            : undefined
        }
      />
    </>
  );
}
