import { getPublished2027MockLink } from "@/lib/mock-papers/catalog";
import type { Metadata } from "next";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademyBookConceptIndex } from "@/lib/content/academyBookConcepts";
import { getPublishedAcademyBooks } from "@/lib/content/academyPublishedBooks";
import { generateAcademyGradeShortcutParams } from "@/lib/content/academyRouteIndex";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import {
  buildAcademySubjectMetadata,
  getAcademySubjectMeta,
} from "@/lib/content/academyMetadata";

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
  return buildAcademySubjectMetadata(grade, "physics");
}

export default async function AcademyPhysicsPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "physics");
  const extrasAll = getAcademyExtrasAll(grade, "physics");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "physics");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      publicSubjectBooks={await getPublishedAcademyBooks(grade)}
      mockPaperLink={/^(9|10|11|12)th$/.test(grade) ? getPublished2027MockLink(grade, "physics") : null}
      subjectSlug="physics"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      bookConceptIndex={await getAcademyBookConceptIndex(grade, "physics", allModules)}
      allModules={allModules}
      moduleFilter="physics"
      videos={getAcademyVideos(grade, "physics")}
      extrasAll={extrasAll}
    />
  );
}
