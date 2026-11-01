import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";
import { getAcademyExtras } from "@/lib/content/courseExtras";
import { getAcademyVideos } from "@/lib/content/academyVideos";
import { isCourseExtraKind } from "@/lib/content/courseExtrasTypes";
import { getAcademySubjectMeta } from "@/lib/content/academyMetadata";

type Props = {
  params: Promise<{ grade: string }>;
  searchParams: Promise<{ view?: string; exercise?: string }>;
};

export default async function AcademyBiologyPage({
  params,
  searchParams,
}: Props) {
  const { grade } = await params;
  const activeView = resolveAcademyIndexView(await searchParams);

  const allModules = getAcademySubjectModules(grade, "biology");
  const modules =
    activeView === "theory" ||
    activeView === "lectures" ||
    activeView === "syllabus"
      ? allModules
      : [];

  const extras = isCourseExtraKind(activeView)
    ? getAcademyExtras(grade, "biology", activeView)
    : null;

  const { title, kicker, heroLine } = getAcademySubjectMeta(grade, "biology");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="biology"
      subjectKicker={kicker}
      subjectTitle={title}
      heroLine={heroLine}
      modules={modules}
      activeView={activeView}
      videos={getAcademyVideos(grade, "biology")}
      extras={extras}
    />
  );
}
