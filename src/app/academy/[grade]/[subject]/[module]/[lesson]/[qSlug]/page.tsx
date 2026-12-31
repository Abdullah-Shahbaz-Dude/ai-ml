import { isNationalBoardReader } from "@/lib/content/academicReader";
import type { Metadata } from "next";
import { generateAcademyQuestionSlugParams } from "@/lib/content/academyRouteIndex";
import { hasAuthoredQuestionSolution } from "@/lib/content/academySolutionStatus";
import { buildAcademyQuestionMetadata } from "@/lib/content/academyQuestionSeo";
import { academyTryReadUtf8, resolveAcademyModuleDir } from "@/lib/content/academyPaths";
import { AcademyQuestionView } from "@/app/academy/components/AcademyQuestionView";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateAcademyQuestionSlugParams();
}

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
  return <AcademyQuestionView params={props.params} />;
}
