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
  return buildAcademySubjectMetadata(grade, "biology");
}

export default async function AcademyBiologyPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "biology");
  const extrasAll = getAcademyExtrasAll(grade, "biology");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "biology");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      publicSubjectBooks={await getPublishedAcademyBooks(grade)}
      subjectSlug="biology"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      allModules={allModules}
      moduleFilter="basic"
      videos={getAcademyVideos(grade, "biology")}
      extrasAll={extrasAll}
    />
  );
}
