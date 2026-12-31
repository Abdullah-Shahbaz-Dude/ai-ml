import { getPublished2027MockLink } from "@/lib/mock-papers/catalog";
import type { Metadata } from "next";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademyBookConceptIndex } from "@/lib/content/academyBookConcepts";
import { getPublishedAcademyBooks } from "@/lib/content/academyPublishedBooks";
import { generateAcademyGradeShortcutParams } from "@/lib/content/academyRouteIndex";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import {
  buildAcademySubjectMetadata,
  getAcademySubjectMeta,
} from "@/lib/content/academyMetadata";
import { getSubjectConcepts } from "@/lib/content/concepts";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return generateAcademyGradeShortcutParams();
}

type Props = {
  params: Promise<{ grade: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { grade } = await params;
  return buildAcademySubjectMetadata(grade, "math");
}

export default async function AcademyMathPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "math");

  const videos = getAcademyVideos(grade, "math");
  const extrasAll = getAcademyExtrasAll(grade, "math");
  const bookConceptIndex = await getAcademyBookConceptIndex(grade, "math", allModules);
  const concepts = bookConceptIndex ? null : await getSubjectConcepts("math");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "math");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      publicSubjectBooks={await getPublishedAcademyBooks(grade)}
      mockPaperLink={/^(9|10|11|12)th$/.test(grade) ? getPublished2027MockLink(grade, "math") : null}
      subjectSlug="math"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      bookConceptIndex={bookConceptIndex}
      allModules={allModules}
      moduleFilter="math"
      videos={videos}
      extrasAll={extrasAll}
      concepts={concepts}
    />
  );
}
