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

export default async function AcademyPhysicsPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "physics");
  const extrasAll = getAcademyExtrasAll(grade, "physics");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "physics");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="physics"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      allModules={allModules}
      moduleFilter="physics"
      videos={getAcademyVideos(grade, "physics")}
      extrasAll={extrasAll}
    />
  );
}
