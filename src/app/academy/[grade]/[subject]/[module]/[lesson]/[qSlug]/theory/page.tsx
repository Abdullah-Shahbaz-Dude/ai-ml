import type { Metadata } from "next";
import { generateAcademyQuestionSlugTheoryParams } from "@/lib/content/academyRouteIndex";
import { buildAcademyQuestionMetadata } from "@/lib/content/academyQuestionSeo";
import { AcademyQuestionTheoryView } from "@/app/academy/components/AcademyQuestionTheoryView";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateAcademyQuestionSlugTheoryParams();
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
  return buildAcademyQuestionMetadata({
    grade,
    subject,
    module,
    lesson,
    qNum: parseQuestionNumber(qSlug),
    kind: "theory",
  });
}

export default async function Page(props: { params: Promise<Params> }) {
  return <AcademyQuestionTheoryView params={props.params} />;
}
