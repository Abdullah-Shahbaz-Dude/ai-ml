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

export default async function AcademyChemistryPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "chemistry");
  const extrasAll = getAcademyExtrasAll(grade, "chemistry");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "chemistry");

  return (
    <AcademySubjectIndexClient
      grade={grade}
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
