import type { Metadata } from "next";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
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
  return buildAcademySubjectMetadata(grade, "chemistry");
}

export default async function AcademyChemistryPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "chemistry");
  const extrasAll = getAcademyExtrasAll(grade, "chemistry");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "chemistry");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      publicSubjectBooks={await getPublishedAcademyBooks(grade)}
      subjectSlug="chemistry"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      allModules={allModules}
      moduleFilter="basic"
      videos={getAcademyVideos(grade, "chemistry")}
      extrasAll={extrasAll}
    />
  );
}
