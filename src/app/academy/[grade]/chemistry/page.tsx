import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";
import { resolveAcademyIndexView } from "@/lib/content/academyExercises";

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
  const modules = activeView === "theory" ? allModules : [];

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectSlug="chemistry"
      subjectKicker="Chemistry"
      subjectTitle={`Chemistry (${grade})`}
      modules={modules}
      activeView={activeView}
    />
  );
}
