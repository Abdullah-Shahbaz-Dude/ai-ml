/** Canonical public curriculum bundles, shared by static page construction and reader assets. */
import type { AcademyTopicMeta } from "./academy";
import { academyTryReadUtf8, academyReaddir } from "./academyPaths";
import { academyModuleUrlSlug, getAcademyLessonVideo } from "./academyVideos";
import { extractExamplesFromMarkdown, resolveAssociatedExercise } from "./academyUnitContent";
import { isNationalBoardReader } from "./academicReader";
import { isPublishedAcademySource } from "./academyIndexability";
import { splitMarkdownSubtopics } from "./academySubtopics";
import { markCanonicalSolutions } from "./academyCanonicalSolutions";
import type { ChapterTopicBundle } from "@/app/academy/components/AcademyLessonPageLayout";
import type { AcademicExerciseGroup } from "@/app/academy/components/AcademicChapterReader";

const chapterTopicBundleCache = new Map<string, Promise<ChapterTopicBundle>>();

/** Add placeholders only for planned subtopics not yet written in the lesson. */
export function withPlannedSubtopics(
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

export async function getChapterTopicBundle(
  grade: string,
  subject: string,
  onDiskModule: string,
  t: AcademyTopicMeta,
  trackReader = false,
  verifyCanonicalSolutions = false,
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
      exerciseQuestions: verifyCanonicalSolutions && tExercise.exerciseSlug
        ? await markCanonicalSolutions(grade, subject, onDiskModule, tExercise.exerciseSlug, tExercise.questions)
        : tExercise.questions,
      exerciseMarkdown: tExercise.exerciseMarkdown,
      exerciseSlug: tExercise.exerciseSlug,
      ...(trackReader || chapter5Bundle || isNationalBoardReader(grade, subject, onDiskModule) ? {
        explanationMarkdown: tExplanation,
        video: getAcademyLessonVideo(grade, subject, academyModuleUrlSlug(onDiskModule), t.slug, String(t.frontmatter.title ?? t.slug)),
      } : {}),
    };
  };

  if (process.env.NODE_ENV === "production") {
    const cacheKey = `${grade}/${subject}/${onDiskModule}/${t.slug}/${verifyCanonicalSolutions ? "verified" : "eager"}`;
    const cached = chapterTopicBundleCache.get(cacheKey);
    if (cached) return cached;
    const pending = build();
    chapterTopicBundleCache.set(cacheKey, pending);
    return pending;
  }

  return build();
}

export function getChapterTopicMetas(topicsInCategory: AcademyTopicMeta[]): AcademyTopicMeta[] {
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

  return chapterTopicMetas;
}

export async function getRemainingChapterExercises(
  grade: string, subject: string, onDiskModule: string, chapterTopics: ChapterTopicBundle[],
  verifyCanonicalSolutions = false,
): Promise<AcademicExerciseGroup[]> {
    const seen = new Set(chapterTopics.map(topic => topic.exerciseSlug).filter(Boolean));
    const entries = await academyReaddir(grade, subject, onDiskModule).catch(() => []);
    const slugs = entries.filter(entry => entry.isFile() && entry.name.endsWith(".questions.json")).map(entry => entry.name.replace(/\.questions\.json$/, ""));
    const results = await Promise.all(slugs.filter(slug => !seen.has(slug)).map(async slug => {
      const item = await resolveAssociatedExercise(grade, subject, onDiskModule, slug);
      return { slug, label: /^exercise-\d+-\d+$/.test(slug) ? "Exercise " + slug.slice(9).replace(/-/g, ".") : slug.replace(/^questions-/, "").split("-").map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(" "), questions: (verifyCanonicalSolutions ? await markCanonicalSolutions(grade, subject, onDiskModule, slug, item.questions) : item.questions) ?? [], markdown: item.exerciseMarkdown };
    }));
    return results.filter(item => item.questions.length || item.markdown);
}
