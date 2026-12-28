import type { Metadata } from "next";
import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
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
      subjectSlug="computer"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      allModules={allModules}
      moduleFilter="computer"
      videos={getAcademyVideos(grade, "computer")}
      extrasAll={extrasAll}
    />
  );
}
