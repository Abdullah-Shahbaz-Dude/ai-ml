import AcademySubjectIndexClient from "../../components/AcademySubjectIndexClient";
import { getAcademySubjectModules } from "@/lib/content/academy";

type Props = {
  params: Promise<{ grade: string }>;
};

export default async function AcademyChemistryPage({ params }: Props) {
  const { grade } = await params;

  const modules = getAcademySubjectModules(grade, "chemistry");

  return (
    <AcademySubjectIndexClient
      grade={grade}
      subjectKicker="Chemistry"
      subjectTitle={`Chemistry (${grade})`}
      modules={modules}
    />
  );
}
