import fs from "node:fs";
import path from "node:path";
import {
  academyExists,
  academyReadUtf8Sync,
  academyReaddirSync,
} from "@/lib/content/academyPaths";
import { splitMarkdownSubtopics } from "@/lib/content/academySubtopics";
import { extractExamplesFromMarkdown } from "@/lib/content/academyUnitContent";

const QUESTION_SLUG_PREFIX = "questions-";

export type AcademyTopicFrontmatter = {
  title: string;
  description: string;
  date?: string;
  readingTime?: string;
  tags?: string[];
  category?: string;
  order?: number;
  categoryOrder?: number;
  hidden?: boolean;
  reference?: string;
  subtopics?: string[];
  exercise?: string | false | null;
};

export function isAcademyAuxiliaryMdx(fileNameOrSlug: string): boolean {
  const clean = fileNameOrSlug.replace(/\.mdx?$/, "");
  return (
    clean === "explanation" ||
    clean.endsWith("-explanation") ||
    clean.startsWith("explanation-") ||
    clean === "textbook" ||
    clean.endsWith("-textbook") ||
    clean === "chapter" ||
    clean.startsWith("examples-") ||
    clean.endsWith(".questions.json") ||
    clean.startsWith(QUESTION_SLUG_PREFIX)
  );
}

export type AcademyTopicMeta = {
  slug: string;
  frontmatter: AcademyTopicFrontmatter;
};

export type AcademyCourseIndexLesson = {
  label: string;
  title: string;
  href: string;
  status?: "complete" | "play" | "locked";
  required?: boolean;
  subtopics?: string[];
  exampleCount?: number;
  examples?: Array<{ id: string; label: string; title: string }>;
  exerciseTitle?: string;
  questionCount?: number;
  questions?: Array<{ number: number; statement: string; partCount?: number }>;
};

export type AcademyCourseIndexModule = {
  numberLabel: string;
  title: string;
  open?: boolean;
  lessons: AcademyCourseIndexLesson[];
};

function parseFrontmatter(raw: string): AcademyTopicFrontmatter {
  const match = raw.match(/^---[\s\S]*?---/);
  const frontmatter: AcademyTopicFrontmatter = {
    title: "",
    description: "",
  };

  if (match) {
    const fmBlock = match[0].replace(/^---/, "").replace(/---$/, "").trim();
    const lines = fmBlock.split("\n");
    for (const line of lines) {
      const [key, ...rest] = line.split(":");
      if (!key || rest.length === 0) continue;
      const value = rest.join(":").trim().replace(/^"|"$/g, "");
      if (key.trim() === "title") frontmatter.title = value;
      if (key.trim() === "description") frontmatter.description = value;
      if (key.trim() === "date") frontmatter.date = value;
      if (key.trim() === "readingTime") frontmatter.readingTime = value;
      if (key.trim() === "tags") {
        try {
          frontmatter.tags = JSON.parse(value) as string[];
        } catch {
          frontmatter.tags = [];
        }
      }
      if (key.trim() === "category") frontmatter.category = value;
      if (key.trim() === "reference") frontmatter.reference = value;
      if (key.trim() === "exercise") {
        const exercise = value.replace(/^'|'$/g, "").trim();
        frontmatter.exercise =
          exercise === "false" || exercise === "none" || exercise === "null"
            ? false
            : exercise;
      }
      if (key.trim() === "subtopics") {
        try {
          frontmatter.subtopics = JSON.parse(value) as string[];
        } catch {
          frontmatter.subtopics = [];
        }
      }
      if (key.trim() === "order") {
        const n = Number(value);
        if (!Number.isNaN(n)) frontmatter.order = n;
      }
      if (key.trim() === "categoryOrder") {
        const n = Number(value);
        if (!Number.isNaN(n)) frontmatter.categoryOrder = n;
      }
      if (key.trim() === "hidden") {
        frontmatter.hidden = value.toLowerCase() === "true";
      }
    }
  }

  return frontmatter;
}

const subjectTopicsCache = new Map<string, AcademyTopicMeta[]>();

export function getAcademySubjectTopics(
  grade: string,
  subject: string,
): AcademyTopicMeta[] {
  const isProd = process.env.NODE_ENV === "production";
  const cacheKey = `${grade}/${subject}`;
  if (isProd) {
    const cached = subjectTopicsCache.get(cacheKey);
    if (cached) return cached;
  }

  if (!academyExists(grade, subject)) {
    if (isProd) subjectTopicsCache.set(cacheKey, []);
    return [];
  }

  const entries = academyReaddirSync(grade, subject);
  const topics: AcademyTopicMeta[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith(".mdx")) continue;
    if (isAcademyAuxiliaryMdx(entry.name)) continue;

    const slug = entry.name.replace(/\.mdx?$/, "");
    const raw = academyReadUtf8Sync(grade, subject, entry.name);
    const frontmatter = parseFrontmatter(raw);
    if (frontmatter.hidden) continue;
    if (!frontmatter.title) frontmatter.title = slug;
    topics.push({ slug, frontmatter });
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith(".")) continue;

    const files = academyReaddirSync(grade, subject, entry.name).filter(
      (f) => f.isFile() && f.name.endsWith(".mdx") && !isAcademyAuxiliaryMdx(f.name),
    );

    for (const file of files) {
      const slug = file.name.replace(/\.mdx?$/, "");
      const raw = academyReadUtf8Sync(grade, subject, entry.name, file.name);
      const frontmatter = parseFrontmatter(raw);
      if (frontmatter.hidden) continue;
      if (!frontmatter.category) frontmatter.category = entry.name;
      if (!frontmatter.title) frontmatter.title = slug;
      topics.push({ slug, frontmatter });
    }
  }

  if (isProd) subjectTopicsCache.set(cacheKey, topics);
  return topics;
}

function parseNumericPrefix(input: string): { num?: number; rest: string } {
  const m = input.match(/^\s*(\d+)\s*[-_.\s]+(.*)$/);
  if (!m) return { rest: input };
  const num = Number(m[1]);
  return { num: Number.isNaN(num) ? undefined : num, rest: m[2] ?? "" };
}

const SLUG_WORD_OVERRIDES: Record<string, string> = {
  mlps: "MLPs",
  pytorch: "PyTorch",
  cnn: "CNN",
  cnns: "CNNs",
  rnns: "RNNs",
  lstms: "LSTMs,",
  grus: "GRUs",
  "1d": "1D",
  nlp: "NLP",
  ml: "ML",
};

function titleFromSlug(slug: string) {
  const stop = new Set(["and", "of", "the", "in", "to", "for", "with", "at"]);
  const words = slug
    .replace(/\d+[-_.\s]+/, "")
    .split(/[-_]/g)
    .filter(Boolean);

  return words
    .map((raw, idx) => {
      const w = raw.toLowerCase();
      if (SLUG_WORD_OVERRIDES[w]) return SLUG_WORD_OVERRIDES[w];
      if (idx !== 0 && stop.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function parseLessonCodeFromSlug(slug: string): string | undefined {
  // Expected patterns like: 1-1-foo, 1.1-foo, 1_1_foo
  // Also supports: 1-8-1-foo (=> 1.8.1)
  const m = slug.match(/^(\d+)[-_.](\d+)(?:[-_.](\d+))?(?:[-_.].*)?$/);
  if (!m) return undefined;
  return m[3] ? `${m[1]}.${m[2]}.${m[3]}` : `${m[1]}.${m[2]}`;
}

function extractSubtopicsFromMdx(raw: string, fm: AcademyTopicFrontmatter): string[] {
  // Use canonical splitMarkdownSubtopics parser so curriculum subtopics match lesson reader sidebar exactly
  const sections = splitMarkdownSubtopics(raw);
  if (sections.length > 1) {
    return sections.map((s) => s.shortTitle);
  }

  if (fm.subtopics && fm.subtopics.length > 0) {
    return fm.subtopics;
  }
  const desc = fm.description || "";
  if (/subtopics:\s*/i.test(desc)) {
    const cleanDesc = desc.replace(/^.*subtopics:\s*/i, "");
    const parts = cleanDesc.split(/,|\band\b/i);
    const items = parts.map((p) => p.trim().replace(/\.$/, "")).filter(Boolean);
    if (items.length > 0) return items;
  }
  return [];
}

const moduleTextbookCache = new Map<string, string | null>();
const subjectModulesCache = new Map<string, AcademyCourseIndexModule[]>();

export async function getModuleTextbookMarkdown(
  grade: string,
  subject: string,
  moduleDir: string,
): Promise<string | null> {
  const isProd = process.env.NODE_ENV === "production";
  const cacheKey = `${grade}/${subject}/${moduleDir}`;
  if (isProd && moduleTextbookCache.has(cacheKey)) {
    return moduleTextbookCache.get(cacheKey) ?? null;
  }

  if (!academyExists(grade, subject, moduleDir)) {
    if (isProd) moduleTextbookCache.set(cacheKey, null);
    return null;
  }

  // Only a dedicated textbook counts; the Book Pages tab shows "coming soon" otherwise
  if (!academyExists(grade, subject, moduleDir, "textbook", "textbook.mdx")) {
    if (isProd) moduleTextbookCache.set(cacheKey, null);
    return null;
  }

  const raw = academyReadUtf8Sync(
    grade,
    subject,
    moduleDir,
    "textbook",
    "textbook.mdx",
  );
  const content = raw.replace(/^---[\s\S]*?---\s*/m, "").trim() || null;
  if (isProd) moduleTextbookCache.set(cacheKey, content);
  return content;
}

function academySubjectManifestPath(grade: string, subject: string): string {
  return path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "generated",
    "academy",
    grade,
    `${subject}-index.json`,
  );
}

/** Read prebuilt sidebar index when manifest exists (production builds). */
export function getAcademySubjectModules(
  grade: string,
  subject: string,
  hrefBase = `/academy/${grade}/${subject}`,
): AcademyCourseIndexModule[] {
  const isProd = process.env.NODE_ENV === "production";
  const cacheKey = `${grade}/${subject}`;
  let baseModules = isProd ? subjectModulesCache.get(cacheKey) : undefined;

  if (!baseModules) {
    const manifestPath = academySubjectManifestPath(grade, subject);
    if (fs.existsSync(/* turbopackIgnore: true */ manifestPath)) {
      try {
        const parsed = JSON.parse(
          fs.readFileSync(/* turbopackIgnore: true */ manifestPath, "utf8"),
        ) as AcademyCourseIndexModule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          baseModules = parsed;
        }
      } catch {
        // fall through to disk scan
      }
    }
    if (!baseModules) {
      baseModules = getAcademySubjectModulesFromDisk(grade, subject);
    }
    if (isProd) {
      subjectModulesCache.set(cacheKey, baseModules);
    }
  }

  const defaultBase = `/academy/${grade}/${subject}`;
  if (hrefBase === defaultBase) {
    return baseModules;
  }
  return baseModules.map((mod) => ({
    ...mod,
    lessons: mod.lessons.map((lesson) => ({
      ...lesson,
      href: lesson.href.replace(defaultBase, hrefBase),
    })),
  }));
}

/** Scans every lesson MDX in a subject (dev / manifest miss). */
export function getAcademySubjectModulesFromDisk(
  grade: string,
  subject: string,
  hrefBase = `/academy/${grade}/${subject}`,
): AcademyCourseIndexModule[] {
  if (!academyExists(grade, subject)) return [];

  const entries = academyReaddirSync(grade, subject).filter(
    (e) => e.isDirectory() && !e.name.startsWith("."),
  );

  const hasNumberedUnits = entries.some((e) => parseNumericPrefix(e.name).num);

  const modules: AcademyCourseIndexModule[] = [];

  for (const dir of entries) {
    const { num: moduleNum, rest } = parseNumericPrefix(dir.name);
    if (hasNumberedUnits && typeof moduleNum !== "number") continue;
    const unitSlugOnDisk = dir.name;
    const unitSlugParam = (rest || dir.name).trim();
    const unitTitle = titleFromSlug(rest || dir.name);

    const files = academyReaddirSync(grade, subject, unitSlugOnDisk).filter(
      (f) => f.isFile() && f.name.endsWith(".mdx") && !isAcademyAuxiliaryMdx(f.name),
    );

    const lessons: Array<{
      lessonOrder?: number;
      lessonCode?: string;
      lessonSlug: string;
      title: string;
      subtopics?: string[];
      exampleCount?: number;
      examples?: Array<{ id: string; label: string; title: string }>;
      exerciseTitle?: string;
      questionCount?: number;
      questions?: Array<{ number: number; statement: string; partCount?: number }>;
    }> = [];

    for (const file of files) {
      const lessonSlug = file.name.replace(/\.mdx?$/, "");
      const raw = academyReadUtf8Sync(grade, subject, unitSlugOnDisk, file.name);
      const fm = parseFrontmatter(raw);
      if ((fm as any)?.hidden === true) continue;
      const code = parseLessonCodeFromSlug(lessonSlug);
      const order = typeof fm.order === "number" ? fm.order : undefined;
      const subtopics = extractSubtopicsFromMdx(raw, fm);

      // Extract worked examples
      const rawExamples = extractExamplesFromMarkdown(raw);
      const exampleCount = rawExamples.length > 0 ? rawExamples.length : undefined;
      const lessonExamples =
        rawExamples.length > 0
          ? rawExamples.map((ex, exIdx) => {
              const match = ex.title.match(/Example\s*([\d\.\w]+)/i);
              const label = match ? `Example ${match[1]}` : `Example ${exIdx + 1}`;
              return {
                id: ex.id,
                label,
                title: ex.title || label,
              };
            })
          : undefined;

      // Extract exercise questions
      let questionCount: number | undefined = undefined;
      let exerciseTitle: string | undefined = undefined;
      let lessonQuestions: Array<{ number: number; statement: string; partCount?: number }> | undefined = undefined;

      const candidateExerciseSlugs: { slug: string; title: string }[] = [];
      const explicitExercise = fm.exercise;

      if (explicitExercise === false || explicitExercise === null || explicitExercise === "none") {
        // Explicitly no exercise for this lesson
      } else if (typeof explicitExercise === "string" && explicitExercise.trim().length > 0) {
        const cleanSlug = explicitExercise.trim().replace(/\.questions\.json$/, "").replace(/\.mdx$/, "");
        const exMatch = cleanSlug.match(/exercise-(\d+)-(\d+)/);
        const title = exMatch ? `Exercise ${exMatch[1]}.${exMatch[2]}` : titleFromSlug(cleanSlug);
        candidateExerciseSlugs.push({ slug: cleanSlug, title });
      } else {
        const mathMatch = lessonSlug.match(/^(\d+)-(\d+)(?:-.*)?$/);
        if (mathMatch) {
          candidateExerciseSlugs.push({
            slug: `exercise-${mathMatch[1]}-${mathMatch[2]}`,
            title: `Exercise ${mathMatch[1]}.${mathMatch[2]}`,
          });
        }
        candidateExerciseSlugs.push(
          { slug: "questions-multiple-choice", title: "Multiple Choice Questions" },
          { slug: "questions-short-answer", title: "Short Answer Questions" },
          { slug: "questions-numerical-problems", title: "Numerical Problems" },
          { slug: "questions-constructed-response", title: "Constructed Response Questions" },
          { slug: "questions-comprehensive", title: "Comprehensive Questions" },
        );
      }

      for (const cand of candidateExerciseSlugs) {
        if (academyExists(grade, subject, unitSlugOnDisk, `${cand.slug}.questions.json`)) {
          try {
            const qRaw = academyReadUtf8Sync(
              grade,
              subject,
              unitSlugOnDisk,
              `${cand.slug}.questions.json`,
            );
            const parsed = JSON.parse(qRaw);
            if (Array.isArray(parsed.questions) && parsed.questions.length > 0) {
              questionCount = parsed.questions.length;
              exerciseTitle = cand.title;
              lessonQuestions = parsed.questions.map((q: any) => ({
                number: q.number,
                statement: typeof q.statement === "string" ? q.statement.trim() : `Question ${q.number}`,
                partCount: Array.isArray(q.parts) ? q.parts.length : 0,
              }));
              break;
            }
          } catch {
            // ignore
          }
        }
      }

      lessons.push({
        lessonOrder: order,
        lessonCode: code,
        lessonSlug,
        title: fm.title || titleFromSlug(lessonSlug),
        subtopics: subtopics.length > 0 ? subtopics : undefined,
        exampleCount,
        examples: lessonExamples,
        exerciseTitle,
        questionCount,
        questions: lessonQuestions,
      });
    }

    lessons.sort((a, b) => {
      const ao = a.lessonOrder ?? Number.POSITIVE_INFINITY;
      const bo = b.lessonOrder ?? Number.POSITIVE_INFINITY;
      if (ao !== bo) return ao - bo;

      if (a.lessonCode && b.lessonCode) {
        const ap = a.lessonCode.split(".").map((x) => Number(x));
        const bp = b.lessonCode.split(".").map((x) => Number(x));

        const len = Math.max(ap.length, bp.length);
        for (let i = 0; i < len; i += 1) {
          const av = ap[i] ?? 0;
          const bv = bp[i] ?? 0;
          if (av !== bv) return av - bv;
        }
      }

      return a.lessonSlug.localeCompare(b.lessonSlug);
    });

    const numberLabel =
      typeof moduleNum === "number" ? String(moduleNum).padStart(2, "0") : "00";

    const moduleLessons: AcademyCourseIndexLesson[] = lessons.map((l, idx) => {
      const lessonCode =
        l.lessonCode ??
        (typeof moduleNum === "number" ? `${moduleNum}.${idx + 1}` : undefined);
      return {
        label: lessonCode ? `LESSON ${lessonCode}` : "LESSON",
        title: l.title,
        href: `${hrefBase}/${unitSlugParam}/${l.lessonSlug}`,
        subtopics: l.subtopics,
        exampleCount: l.exampleCount,
        examples: l.examples,
        exerciseTitle: l.exerciseTitle,
        questionCount: l.questionCount,
        questions: l.questions,
      };
    });

    modules.push({
      numberLabel,
      title: unitTitle,
      lessons: moduleLessons,
      open: moduleNum === 1,
    });
  }

  modules.sort((a, b) => {
    const an = Number(a.numberLabel);
    const bn = Number(b.numberLabel);
    if (!Number.isNaN(an) && !Number.isNaN(bn) && an !== bn) return an - bn;
    return a.title.localeCompare(b.title);
  });

  return modules;
}
