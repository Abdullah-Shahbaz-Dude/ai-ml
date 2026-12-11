import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademySubjectMeta } from "@/lib/content/academyMetadata";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ grade: string }>;
};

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
