import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { getAcademyExtrasAll } from "@/lib/content/courseExtras";
import { getAcademySubjectMeta } from "@/lib/content/academyMetadata";
import { getSubjectConcepts } from "@/lib/content/concepts";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyMathPage({ params }: Props) {
  const { grade } = await params;

  const allModules = getAcademySubjectModules(grade, "math");

  const videos = getAcademyVideos(grade, "math");
  const extrasAll = getAcademyExtrasAll(grade, "math");
  const concepts = await getSubjectConcepts("math");

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "math");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="math"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      allModules={allModules}
      moduleFilter="math"
      videos={videos}
      extrasAll={extrasAll}
      concepts={concepts}
    />
  );
}
