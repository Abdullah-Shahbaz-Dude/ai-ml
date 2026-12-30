import { getAcademyChapterNavigation } from "@/lib/content/academyChapterNavigation";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateAcademyQuestionSlugPartParams } from "@/lib/content/academyRouteIndex";
import { academyQuestionHeading, buildAcademyQuestionMetadata } from "@/lib/content/academyQuestionSeo";
import Link from "next/link";

import AcademyLessonPageLayout from "@/app/academy/components/AcademyLessonPageLayout";
import { getAcademySubjectTopics } from "@/lib/content/academy";
import {
  academyAbs,
  academyTryReadUtf8,
  resolveAcademyLessonSlug,
  resolveAcademyModuleDir,
} from "@/lib/content/academyPaths";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  // All unique numeric/letter canonical parts remain static. Roman aliases
  // are redirected to the equivalent numeric static page by next.config.ts.
  const romanAliases = new Set(["pi","pii","piii","piv","pv","pvi","pvii","pviii","pix","px","pxi","pxii","pxiii","pxiv","pxv"]);
  return generateAcademyQuestionSlugPartParams().filter(route => !romanAliases.has(route.pSlug));
}

export async function generateMetadata(props: {
  params: Promise<{
    grade: string;
    subject: string;
    module: string;
    lesson: string;
    qSlug: string;
    pSlug: string;
  }>;
}): Promise<Metadata> {
  const { grade, subject, module, lesson, qSlug, pSlug } = await props.params;
  const m = qSlug.trim().match(/^q(\d+)$/i);
  const qNum = m ? Number(m[1]) : null;
  return buildAcademyQuestionMetadata({
    grade,
    subject,
    module,
    lesson,
    qNum: qNum && Number.isFinite(qNum) && qNum > 0 ? qNum : null,
    kind: "part",
    partLabel: pSlug,
  });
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
  pSlug: string;
};


function parseQuestionNumber(qSlug: string): number | null {
  const s = String(qSlug ?? "").trim();
  const m = s.match(/^q(\d+)$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function intToRoman(n: number): string | null {
  if (!Number.isFinite(n) || n <= 0 || n >= 4000) return null;

  const pairs: Array<[number, string]> = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];

  let rem = Math.floor(n);
  let out = "";
  for (const [value, sym] of pairs) {
    while (rem >= value) {
      out += sym;
      rem -= value;
    }
  }
  return out || null;
}

function parsePartLabelFromPSlug(pSlug: string): string | null {
  const s = String(pSlug ?? "").trim();
  const m = s.match(/^p(.+)$/i);
  if (!m) return null;

  const raw = decodeURIComponent(m[1] ?? "").trim();
  if (!raw) return null;

  const numeric = Number(raw);
  if (Number.isFinite(numeric) && numeric > 0) {
    const roman = intToRoman(numeric);
    return roman ? roman.toLowerCase() : String(numeric);
  }

  return raw;
}

function romanToInt(raw: string): number | null {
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
}

export default async function Page(props: { params: Promise<Params> }) {
  const { grade, subject, module, lesson, qSlug, pSlug } = await props.params;

  const qNum = parseQuestionNumber(qSlug);
  if (!qNum) notFound();

  const partLabel = parsePartLabelFromPSlug(pSlug);
  if (!partLabel) notFound();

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

  const headerDescription = String(question?.statement ?? "").trim();
  const partIndex = parts.findIndex((p) => {
    const label = String(p?.label ?? "").trim();
    if (!label) return false;
    const normalized = label.toLowerCase();
    if (normalized === String(partLabel).toLowerCase()) return true;

    const roman = romanToInt(label);
    if (typeof roman === "number") {
      const partNumFromSlug = Number(String(pSlug).replace(/^p/i, ""));
      if (Number.isFinite(partNumFromSlug) && partNumFromSlug === roman) {
        return true;
      }
    }
    return false;
  });

  const headerTitle = /^(9|10|11|12)th$/.test(grade) ? `${academyQuestionHeading(onDiskModule, onDiskLesson, qNum)} · Part (${parts[partIndex]?.label ?? partLabel})` : `Question ${qNum}`;
  const prevPart = partIndex > 0 ? parts[partIndex - 1] : undefined;
  const nextPart =
    partIndex >= 0 && partIndex < parts.length - 1
      ? parts[partIndex + 1]
      : undefined;

  const baseQuestionHref = `/academy/${grade}/${subject}/${module}/${onDiskLesson}/q${qNum}`;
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
  const sideNavItems: SideNavItem[] = parts.map((p) => {
    const href = makePartHref(p.label);
    const active = href.endsWith(`/${String(pSlug)}`);
    const preview = String(p.text ?? "").trim();
    const short = preview ? preview.replace(/\s+/g, " ") : "";
    return {
      label: short ? `(${p.label}) ${short}` : `(${p.label})`,
      href,
      active,
    };
  });

  const footerNav =
    prevPart || nextPart ? (
      <div className="mt-20 flex flex-col gap-8 pt-10 border-t border-slate-200 sm:flex-row sm:items-center sm:justify-between">
        {prevPart ? (
          <Link
            href={makePartHref(prevPart.label)}
            className="flex items-center gap-3 text-slate-500 hover:text-indigo-700 transition-all"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            <div className="text-left">
              <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Previous Part
              </div>
              <div className="font-semibold text-sm">({prevPart.label})</div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextPart ? (
          <Link
            href={makePartHref(nextPart.label)}
            className="flex items-center gap-3 text-indigo-700 hover:text-indigo-900 transition-all text-right sm:justify-end"
          >
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold tracking-widest text-indigo-400">
                Next Part
              </div>
              <div className="font-semibold text-sm">({nextPart.label})</div>
            </div>
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        ) : null}
      </div>
    ) : undefined;

  const safePart = partLabel.replace(/[^a-z0-9_-]/gi, "");
  if (!safePart) notFound();

  const mdxPathPrimary = academyAbs(
    grade,
    subject,
    onDiskModule,
    onDiskLesson,
    `q${qNum}`,
    `p-${safePart}.mdx`,
  );

  const raw =
    (await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      onDiskLesson,
      `q${qNum}`,
      `p-${safePart}.mdx`,
    )) ??
    (await academyTryReadUtf8(
      grade,
      subject,
      onDiskModule,
      onDiskLesson,
      `q${qNum}`,
      `${safePart}.mdx`,
    ));
  if (raw === null) {
    const missingMarkdown = `## Part solution coming soon\n\nThis material has not been published yet. You can return to the exercise to continue practising.`;
    return (
      <AcademyLessonPageLayout
        grade={grade}
        subject={subject}
        categorySlug={module}
        chapterNavigation={getAcademyChapterNavigation(grade, subject, onDiskModule, topics)}
        topicsInCategory={topicsInCategory}
        currentTopicSlug={onDiskLesson}
        markdown={missingMarkdown}
      />
    );
  }

  const content = raw.replace(/^---[\s\S]*?---\s*/m, "");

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
      backHref={baseQuestionHref}
      backLabel={`Question ${qNum}`}
      sideNavTitle={sideNavTitle}
      sideNavItems={sideNavItems}
    />
  );
}
