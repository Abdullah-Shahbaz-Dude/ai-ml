import { getAcademyChapterNavigation } from "@/lib/content/academyChapterNavigation";
import { notFound } from "next/navigation";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import {
  academyTryReadUtf8,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";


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

export async function AcademyQuestionTheoryView(props: {
  params: Promise<Params>;
  baseHref?: string;
  embeddedDashboard?: boolean;
}) {
  const { grade, subject, module, lesson, qSlug } = await props.params;
  const baseHref = props.baseHref ?? `/academy/${grade}/${subject}`;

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

  const qNum = parseQuestionNumber(qSlug);
  if (!qNum) notFound();

  const raw = await academyTryReadUtf8(
    grade,
    subject,
    onDiskModule,
    onDiskLesson,
    `q${qNum}`,
    "theory.mdx",
  );
  if (raw === null) {
    const missingMarkdown = `## Theory coming soon\n\nThis material has not been published yet. You can return to the exercise to continue practising.`;
    return (
      <AcademyLessonPageLayout
        {...(props.baseHref ? { baseHref } : {})}
        {...(props.embeddedDashboard ? { embeddedDashboard: true } : {})}
        grade={grade}
        subject={subject}
        categorySlug={module}
        chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics, baseHref)}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        markdown={missingMarkdown}
        {...(props.embeddedDashboard ? { backHref: `${baseHref}/${module}/${onDiskLesson}/q${qNum}`, backLabel: `Question ${qNum}` } : {})}
      />
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

  return (
    <AcademyLessonPageLayout
      {...(props.baseHref ? { baseHref } : {})}
      {...(props.embeddedDashboard ? { embeddedDashboard: true } : {})}
      grade={grade}
      subject={subject}
      categorySlug={module}
      chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics, baseHref)}
      topicsInCategory={topicsInCategory}
      currentTopicSlug={onDiskLesson}
      markdown={content}
      {...(props.embeddedDashboard ? { backHref: `${baseHref}/${module}/${onDiskLesson}/q${qNum}`, backLabel: `Question ${qNum}` } : {})}
    />
  );
}
