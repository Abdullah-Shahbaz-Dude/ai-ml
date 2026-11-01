import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";

type Props = {
  params: Promise<{ grade: string }>;
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function AcademyChemistryPage({
  params,
  searchParams,
}: Props) {
  const { grade } = await params;
  const activeView = resolveAcademyIndexView(await searchParams);

  const allModules = getAcademySubjectModules(grade, "chemistry");
  const modules =
    activeView === "theory" ||
    activeView === "lectures" ||
    activeView === "syllabus"
      ? allModules
      : [];

  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, "chemistry", activeView)
    : null;

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="chemistry"
      subjectKicker="Chemistry"
      subjectTitle={`Chemistry (${grade})`}
      modules={modules}
      activeView={activeView}
      videos={getAcademyVideos(grade, "chemistry")}
      extras={extras}
    />
  );
}
