import { getAcademyChapterNavigation } from "@/lib/content/academyChapterNavigation";
import { isNationalBoardReader } from "@/lib/content/academicReader";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateAcademyQuestionSlugParams } from "@/lib/content/academyRouteIndex";
import { hasAuthoredQuestionSolution } from "@/lib/content/academySolutionStatus";
import { academyQuestionHeading, buildAcademyQuestionMetadata } from "@/lib/content/academyQuestionSeo";
import Link from "next/link";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import {
  academyTryReadUtf8,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";
import {
  academyModuleUrlSlug,
  getAcademyLessonVideo,
} from "@/lib/content/academyVideos";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateAcademyQuestionSlugParams();
}

type QuestionsManifest = {
  questions?: Array<{
    number: number;
    statement?: string;
    parts?: Array<{ label: string; text: string }>;
  }>;
};

type SideNavItem = {
  label: string;
  href: string;
  active?: boolean;
  indent?: boolean;
};

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  qSlug: string;
};

function parseQuestionNumber(qSlug: string): number | null {
  const s = String(qSlug ?? "").trim();
  const m = s.match(/^q(\d+)$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { grade, subject, module, lesson, qSlug } = await props.params;
  const qNum = parseQuestionNumber(qSlug);
  const metadata = await buildAcademyQuestionMetadata({
    grade,
    subject,
    module,
    lesson,
    qNum,
    kind: "solution",
  });
  // Manifest-backed exercise prompts are accessible before the worked
  // solution is published, but don't index placeholder pages.
  if (isNationalBoardReader(grade, subject, module) && lesson.startsWith("questions-") && qNum !== null) {
    const moduleDir = await resolveAcademyModuleDir(grade, subject, module);
    const solution = await academyTryReadUtf8(grade, subject, moduleDir, lesson, `q${qNum}`, "solution.mdx");
    if (!hasAuthoredQuestionSolution(solution)) {
      return { ...metadata, robots: { index: false, follow: true } };
    }
  }
  return metadata;
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson, qSlug } = await props.params;

  const onDiskModule = await resolveAcademyModuleDir(grade, subject, module);
  const onDiskLesson = await resolveAcademyLessonSlug(
    grade,
    subject,
    onDiskModule,
    lesson,
  );

  const topics = getAcademySubjectTopics(grade, subject);
  const topicsInCategory = topics.filter(
    (t) => (t.frontmatter.category ?? "") === onDiskModule,
  );

  const lessonMeta = topics.find(
    (t) =>
      t.slug === onDiskLesson &&
      (t.frontmatter.category ?? "") === onDiskModule,
  );
  const video = getAcademyLessonVideo(
    grade,
    subject,
    academyModuleUrlSlug(module),
    onDiskLesson,
    String(lessonMeta?.frontmatter.title ?? "").trim() || onDiskLesson,
  );

  const qNum = parseQuestionNumber(qSlug);
  if (!qNum) notFound();

  let manifest: QuestionsManifest | null = null;
  const rawQuestions = await academyTryReadUtf8(
    grade,
    subject,
    onDiskModule,
    `${onDiskLesson}.questions.json`,
  );
  if (rawQuestions) {
    try {
      manifest = JSON.parse(rawQuestions) as QuestionsManifest;
    } catch {
      manifest = null;
    }
  }

  const question = (manifest?.questions ?? []).find((x) => x.number === qNum);
  const parts = question?.parts ?? [];
  const isChapterExercise = isNationalBoardReader(grade, subject, onDiskModule) && onDiskLesson.startsWith("questions-");
  if (isChapterExercise && !question) notFound();

  const headerTitle = /^(9|10|11|12)th$/.test(grade) ? academyQuestionHeading(onDiskModule, onDiskLesson, qNum, lessonMeta?.frontmatter.title) : `Question ${qNum}`;
  const headerDescription = String(question?.statement ?? "").trim();

  const manifestQuestionNumbers = (manifest?.questions ?? [])
    .map((q) => q.number)
    .filter((n): n is number => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);
  const questionNumbers = isChapterExercise
    ? (await Promise.all(manifestQuestionNumbers.map(async num => ({
        num,
        published: hasAuthoredQuestionSolution(await academyTryReadUtf8(grade, subject, onDiskModule, onDiskLesson, `q${num}`, "solution.mdx")),
      })))).filter(item => item.published).map(item => item.num)
    : manifestQuestionNumbers;
  const qIndex = questionNumbers.indexOf(qNum);
  const prevQ = qIndex > 0 ? questionNumbers[qIndex - 1] : null;
  const nextQ =
    qIndex >= 0 && qIndex < questionNumbers.length - 1
      ? questionNumbers[qIndex + 1]
      : null;

  const baseQuestionHref = `/academy/${grade}/${subject}/${module}/${onDiskLesson}/q${qNum}`;

  const romanToInt = (raw: string): number | null => {
    const s = String(raw ?? "")
      .trim()
      .toUpperCase();
    if (!s) return null;
    if (!/^[IVXLCDM]+$/.test(s)) return null;

    const map: Record<string, number> = {
      I: 1,
      V: 5,
      X: 10,
      L: 50,
      C: 100,
      D: 500,
      M: 1000,
    };

    let total = 0;
    for (let i = 0; i < s.length; i += 1) {
      const cur = map[s[i]];
      const next = i + 1 < s.length ? map[s[i + 1]] : 0;
      if (!cur) return null;
      if (next > cur) total -= cur;
      else total += cur;
    }
    return total > 0 ? total : null;
  };

  const makePartHref = (label: string) => {
    const labelRaw = String(label ?? "").trim();
    const roman = romanToInt(labelRaw);
    const numeric = Number(labelRaw);
    const partSeg = Number.isFinite(numeric)
      ? `p${numeric}`
      : typeof roman === "number"
        ? `p${roman}`
        : `p${encodeURIComponent(labelRaw)}`;
    return `${baseQuestionHref}/${partSeg}`;
  };

  const sideNavTitle = `Question ${qNum}`;
  const sideNavItems: SideNavItem[] =
    parts.length > 0 && !isChapterExercise
      ? parts.map((p) => {
          const preview = String(p.text ?? "").trim();
          const short = preview ? preview.replace(/\s+/g, " ") : "";
          return {
            label: short ? `(${p.label}) ${short}` : `(${p.label})`,
            href: makePartHref(p.label),
          };
        })
      : questionNumbers.map((num) => ({
          label: `Question ${num}`,
          href: `/academy/${grade}/${subject}/${module}/${onDiskLesson}/q${num}`,
          active: num === qNum,
        }));

  const raw = await academyTryReadUtf8(
    grade,
    subject,
    onDiskModule,
    onDiskLesson,
    `q${qNum}`,
    "solution.mdx",
  );
  const body = raw?.replace(/^---[\s\S]*?---\s*/m, "").trim();
  const isMissingChapterSolution = isChapterExercise &&
    !hasAuthoredQuestionSolution(body);
  if (raw === null && !isChapterExercise) {
    return (
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics)}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        markdown={"## Solution coming soon\n\nThis material has not been published yet. You can return to the exercise to continue practising."}
        headerTitle={headerTitle}
        headerDescription={headerDescription}
        video={video}
      />
    );
  }

  // MCQ choices and ordinary exercise subparts remain on the canonical
  // question page instead of linking to duplicate answer-choice URLs.
  const partsMarkdown = isChapterExercise && parts.length
    ? `## ${onDiskLesson === "questions-multiple-choice" ? "Answer choices" : "Question parts"}\n\n${parts.map(part => `- (${part.label}) ${part.text}`).join("\n")}\n\n`
    : "";
  const content = partsMarkdown +
    (isMissingChapterSolution ? "## Solution not available yet\n\nTry the question using the chapter notes. The worked solution will be added when it has been reviewed." : body ?? "");

  const footerNav =
    prevQ || nextQ ? (
      <div className="mt-20 flex flex-col gap-8 pt-10 border-t border-slate-200 sm:flex-row sm:items-center sm:justify-between">
        {prevQ ? (
          <Link
            href={`/academy/${grade}/${subject}/${module}/${onDiskLesson}/q${prevQ}`}
            className="flex items-center gap-3 text-slate-500 hover:text-indigo-700 transition-all"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            <div className="text-left">
              <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Previous Question
              </div>
              <div className="font-semibold text-sm">Question {prevQ}</div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextQ ? (
          <Link
            href={`/academy/${grade}/${subject}/${module}/${onDiskLesson}/q${nextQ}`}
            className="flex items-center gap-3 text-indigo-700 hover:text-indigo-900 transition-all text-right sm:justify-end"
          >
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
                Next Question
              </div>
              <div className="font-semibold text-sm">Question {nextQ}</div>
            </div>
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        ) : null}
      </div>
    ) : undefined;

  const exerciseLessonHref = `/academy/${grade}/${subject}/${module}/${onDiskLesson}`;
  const exerciseBackLabel = lessonMeta?.frontmatter.title || onDiskLesson;

  return (
    <AcademyLessonPageLayout
      grade={grade}
      subject={subject}
      categorySlug={module}
      chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics)}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={onDiskLesson}
      markdown={content}
      headerTitle={headerTitle}
      headerDescription={headerDescription}
      footerNav={footerNav}
      backHref={exerciseLessonHref}
      backLabel={exerciseBackLabel}
      sideNavTitle={sideNavTitle}
      sideNavItems={sideNavItems}
      video={video}
    />
  );
}
