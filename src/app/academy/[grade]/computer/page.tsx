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
  return buildAcademySubjectMetadata(grade, "computer");
}

export default async function AcademyComputerPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "computer");
  const extrasAll = getAcademyExtrasAll(grade, "computer");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "computer");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      publicSubjectBooks={await getPublishedAcademyBooks(grade)}
      mockPaperLink={/^(9|10|11|12)th$/.test(grade) ? getPublished2027MockLink(grade, "computer") : null}
      subjectSlug="computer"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      bookConceptIndex={await getAcademyBookConceptIndex(grade, "computer", allModules)}
      allModules={allModules}
      moduleFilter="computer"
      videos={getAcademyVideos(grade, "computer")}
      extrasAll={extrasAll}
    />
  );
}
