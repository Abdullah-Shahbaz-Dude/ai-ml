import type { Metadata } from "next";
import { generateAcademyQuestionSlugPartParams } from "@/lib/content/academyRouteIndex";
import { buildAcademyQuestionMetadata } from "@/lib/content/academyQuestionSeo";
import { AcademyQuestionPartView } from "@/app/academy/components/AcademyQuestionPartView";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  // All unique numeric/letter canonical parts remain static. Roman aliases
  // are redirected to the equivalent numeric static page by next.config.ts.
  const romanAliases = new Set(["pi","pii","piii","piv","pv","pvi","pvii","pviii","pix","px","pxi","pxii","pxiii","pxiv","pxv"]);
  return generateAcademyQuestionSlugPartParams().filter(route => !romanAliases.has(route.pSlug));
}

type Params = {
  grade: string;
  subject: string;
  module: string;
  lesson: string;
  qSlug: string;
  pSlug: string;
};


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

export default async function Page(props: { params: Promise<Params> }) {
  return <AcademyQuestionPartView params={props.params} />;
}
